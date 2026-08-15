"use server";

import { createClient } from "@supabase/supabase-js";
import { mapTransactionStatusToOrderStatus, isValidTransactionStatus } from "@/lib/utils/midtransMapper";

export async function syncOrderStatus(orderId: string) {
  try {
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
    const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY!;
    const supabase = createClient(supabaseUrl, supabaseServiceKey);

    // 1. Get the order from database
    const { data: order, error: orderError } = await supabase
      .from("order")
      .select("id, order_status, midtrans_order_id, total_amount")
      .eq("id", orderId)
      .single();

    if (orderError || !order) {
      return { success: false, error: "Order not found" };
    }

    // If there's no midtrans_order_id, we can't check Midtrans
    if (!order.midtrans_order_id) {
      return { success: false, error: "No Midtrans ID" };
    }

    const serverKey = process.env.MIDTRANS_SERVER_KEY;
    if (!serverKey) return { success: false, error: "Server config error" };

    const authString = Buffer.from(`${serverKey}:`).toString("base64");

    // 2. Fetch status from Midtrans API
    const response = await fetch(
      `https://api.sandbox.midtrans.com/v2/${order.midtrans_order_id}/status`,
      {
        method: "GET",
        headers: {
          "Accept": "application/json",
          "Content-Type": "application/json",
          "Authorization": `Basic ${authString}`,
        },
        // Don't cache this request
        cache: "no-store"
      }
    );

    if (!response.ok) {
      // If 404, the transaction might not exist yet in Midtrans or hasn't been paid
      if (response.status === 404) {
        return { success: true, status: order.order_status }; 
      }
      return { success: false, error: "Failed to fetch from Midtrans" };
    }

    const midtransData = await response.json();
    const transaction_status = midtransData.transaction_status;
    const transaction_id = midtransData.transaction_id;

    if (!transaction_status) {
      return { success: true, status: order.order_status };
    }

    const newOrderStatus = mapTransactionStatusToOrderStatus(transaction_status);
    const safeTxStatus = isValidTransactionStatus(transaction_status) 
      ? transaction_status 
      : "pending";

    // 3. Update Database (Payment & Order)
    const { data: existingPayment } = await supabase
      .from("payment")
      .select("id")
      .eq("midtrans_transaction_id", transaction_id)
      .single();

    if (existingPayment) {
      await supabase
        .from("payment")
        .update({
          transaction_status: safeTxStatus,
          payment_type: midtransData.payment_type || null,
          gross_amount: parseFloat(midtransData.gross_amount),
          transaction_time: midtransData.transaction_time || new Date().toISOString(),
          raw_response: midtransData
        })
        .eq("id", existingPayment.id);
    } else {
      await supabase
        .from("payment")
        .insert({
          order_id: order.id,
          midtrans_transaction_id: transaction_id,
          transaction_status: safeTxStatus,
          payment_type: midtransData.payment_type || null,
          gross_amount: parseFloat(midtransData.gross_amount),
          transaction_time: midtransData.transaction_time || new Date().toISOString(),
          raw_response: midtransData
        });
    }

    await supabase
      .from("order")
      .update({ order_status: newOrderStatus })
      .eq("id", order.id);

    // Decrement stock only when payment is confirmed and order was not already paid
    const isPaid = transaction_status === "settlement" || transaction_status === "capture";
    const wasNotPaid = order.order_status === "pending" || order.order_status === "awaiting_payment";
    
    if (isPaid && wasNotPaid) {
      const { data: orderItems } = await supabase
        .from("order_item")
        .select("product_id, quantity")
        .eq("order_id", order.id);

      if (orderItems && orderItems.length > 0) {
        for (const item of orderItems) {
          const { error: stockErr } = await supabase.rpc("decrement_stock", {
            p_product_id: item.product_id,
            p_quantity: item.quantity,
          });
          if (stockErr) {
            console.error("Failed to decrement stock in sync:", stockErr.message);
          }
        }
      }
    }

    return { success: true, status: newOrderStatus };
  } catch (error) {
    console.error("Sync error:", error);
    return { success: false, error: "Sync exception" };
  }
}
