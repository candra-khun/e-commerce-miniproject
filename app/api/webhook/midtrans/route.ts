import { NextResponse } from "next/server";
import crypto from "crypto";
import { createClient } from "@supabase/supabase-js";
import { mapTransactionStatusToOrderStatus, isValidTransactionStatus } from "@/lib/utils/midtransMapper";

export async function POST(req: Request) {
  try {
    const body = await req.json();

    const {
      order_id,
      status_code,
      gross_amount,
      signature_key,
      transaction_status,
      transaction_id,
      payment_type,
      transaction_time
    } = body;

    const serverKey = process.env.MIDTRANS_SERVER_KEY;
    if (!serverKey) {
      console.error("MIDTRANS_SERVER_KEY is not defined");
      return NextResponse.json({ error: "Server config error" }, { status: 500 });
    }

    // 1. Verify Signature Key
    const hashData = `${order_id}${status_code}${gross_amount}${serverKey}`;
    const generatedSignature = crypto.createHash("sha512").update(hashData).digest("hex");

    if (generatedSignature !== signature_key) {
      console.error("Invalid signature key:", { expected: generatedSignature, received: signature_key });
      return NextResponse.json({ error: "Invalid signature" }, { status: 401 });
    }

    // 2. Initialize Supabase Service Role client to bypass RLS for webhook
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

    if (!supabaseUrl || !supabaseServiceKey) {
      console.error("Supabase config is missing");
      return NextResponse.json({ error: "Server config error" }, { status: 500 });
    }

    const supabase = createClient(supabaseUrl, supabaseServiceKey);

    // 3. Find the order by midtrans_order_id
    const { data: orderData, error: orderError } = await supabase
      .from("order")
      .select("id, order_status")
      .eq("midtrans_order_id", order_id)
      .single();

    if (orderError || !orderData) {
      console.error("Order not found for midtrans_order_id:", order_id);
      return NextResponse.json({ error: "Order not found" }, { status: 404 });
    }

    const internalOrderId = orderData.id;
    const newOrderStatus = mapTransactionStatusToOrderStatus(transaction_status);
    
    // Fallback if transaction_status is weird
    const safeTxStatus = isValidTransactionStatus(transaction_status) 
      ? transaction_status 
      : "pending";

    // 4. Update or Insert to `payment` table
    // However, payment id uses uuid default gen_random_uuid(), so we can't easily upsert 
    // without knowing the ID. Midtrans transaction_id might not be a valid uuid.
    // Let's insert, or if it already exists by order_id + midtrans_transaction_id, update it.
    // Wait, `onConflict: "midtrans_transaction_id"` requires `midtrans_transaction_id` to have a UNIQUE constraint!
    // The current schema DOES NOT have a unique constraint on midtrans_transaction_id.
    // Let's just do a select first, then update or insert.
    
    const { data: existingPayment } = await supabase
      .from("payment")
      .select("id")
      .eq("midtrans_transaction_id", transaction_id)
      .single();

    if (existingPayment) {
      // Update
      await supabase
        .from("payment")
        .update({
          transaction_status: safeTxStatus,
          payment_type: payment_type || null,
          gross_amount: parseFloat(gross_amount),
          transaction_time: transaction_time || new Date().toISOString(),
          raw_response: body as any
        })
        .eq("id", existingPayment.id);
    } else {
      // Insert
      await supabase
        .from("payment")
        .insert({
          order_id: internalOrderId,
          midtrans_transaction_id: transaction_id,
          transaction_status: safeTxStatus,
          payment_type: payment_type || null,
          gross_amount: parseFloat(gross_amount),
          transaction_time: transaction_time || new Date().toISOString(),
          raw_response: body as any
        });
    }

    // 5. Update `order_status` in `order` table
    const { error: orderUpdateError } = await supabase
      .from("order")
      .update({ order_status: newOrderStatus })
      .eq("id", internalOrderId);

    if (orderUpdateError) {
      console.error("Failed to update order status:", orderUpdateError);
      return NextResponse.json({ error: "Database error" }, { status: 500 });
    }

    // 6. Decrement stock ONLY when payment is definitively confirmed
    //    and order was not already marked as paid.
    //    This ensures stock is not lost for cancelled/expired/failed payments
    //    and prevents double-decrement on duplicate webhook calls.
    const isPaid = transaction_status === "settlement" || transaction_status === "capture";
    const wasNotPaid = orderData.order_status === "pending" || orderData.order_status === "awaiting_payment";

    if (isPaid && wasNotPaid) {
      // Fetch order items to know which products and how many to decrement
      const { data: orderItems } = await supabase
        .from("order_item")
        .select("product_id, quantity")
        .eq("order_id", internalOrderId);

      if (orderItems && orderItems.length > 0) {
        // Decrement each product's stock
        for (const item of orderItems) {
          const { error: stockError } = await supabase.rpc("decrement_stock", {
            p_product_id: item.product_id,
            p_quantity: item.quantity,
          });

          if (stockError) {
            // Log but don't fail the webhook — Midtrans must get 200 OK
            console.error(`Failed to decrement stock for product ${item.product_id}:`, stockError.message);
          }
        }
      }
    }

    // Return 200 OK so Midtrans stops retrying
    return NextResponse.json({ message: "OK" }, { status: 200 });

  } catch (error: any) {
    console.error("Webhook processing error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
