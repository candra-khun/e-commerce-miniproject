"use server";

import { createClient } from "@/lib/supabase/server";
import { CartItem } from "@/lib/store/cartStore";

export async function processCheckout(
  formData: FormData,
  items: CartItem[]
) {
  try {
    // ── Server-Side Validation ────────────────────────────────
    const customer_name = (formData.get("name") as string)?.trim();
    const customer_email = (formData.get("email") as string)?.trim().toLowerCase();
    const customer_address = (formData.get("address") as string)?.trim();

    // Required field checks
    if (!customer_name || !customer_email || !customer_address) {
      return { success: false, error: "Semua field wajib diisi." };
    }

    // Min-length checks
    if (customer_name.length < 3) {
      return { success: false, error: "Nama minimal 3 karakter." };
    }
    if (customer_address.length < 10) {
      return { success: false, error: "Alamat terlalu pendek, mohon isi alamat lengkap (minimal 10 karakter)." };
    }

    // Email format validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(customer_email)) {
      return { success: false, error: "Format email tidak valid." };
    }

    // Cart validation
    if (items.length === 0) {
      return { success: false, error: "Keranjang belanja kosong." };
    }
    if (items.length > 20) {
      return { success: false, error: "Terlalu banyak jenis produk (maksimal 20)." };
    }

    // Item quantity validation
    for (const item of items) {
      if (!Number.isInteger(item.quantity) || item.quantity < 1) {
        return { success: false, error: `Jumlah untuk produk "${item.name}" tidak valid.` };
      }
      if (item.quantity > 999) {
        return { success: false, error: `Jumlah untuk produk "${item.name}" melebihi batas (maks 999).` };
      }
    }
    // ─────────────────────────────────────────────────────────

    const supabase = await createClient();

    // 1. Call RPC to create order and items
    const { data: orderData, error: rpcError } = await supabase.rpc(
      "create_order_transaction",
      {
        p_customer_name: customer_name,
        p_customer_email: customer_email,
        p_customer_address: customer_address,
        p_items: items.map(item => ({ id: item.id, quantity: item.quantity }))
      }
    );

    if (rpcError) {
      console.error("RPC Error:", rpcError);
      return { success: false, error: "Gagal membuat pesanan (RPC). " + rpcError.message };
    }

    const orderId = orderData.order_id;
    const totalAmount = orderData.total_amount;

    // 2. Call Midtrans Snap API
    const midtransServerKey = process.env.MIDTRANS_SERVER_KEY;
    if (!midtransServerKey) {
      throw new Error("MIDTRANS_SERVER_KEY is missing");
    }

    const authString = Buffer.from(`${midtransServerKey}:`).toString("base64");
    
    // Generate a unique Midtrans order ID to avoid conflicts
    const midtransOrderId = `ORDER-${orderId.substring(0, 8)}-${Date.now()}`;

    const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || "http://localhost:3000";

    const midtransPayload = {
      transaction_details: {
        order_id: midtransOrderId,
        gross_amount: Math.round(totalAmount)
      },
      customer_details: {
        first_name: customer_name,
        email: customer_email,
      },
      item_details: items.map(item => ({
        id: item.id,
        price: Math.round(item.price),
        quantity: item.quantity,
        name: item.name.substring(0, 50)
      })),
      callbacks: {
        finish: `${baseUrl}/checkout/success?order_id=${midtransOrderId}`,
        unfinish: `${baseUrl}/checkout/success?order_id=${midtransOrderId}`,
        error: `${baseUrl}/checkout/success?order_id=${midtransOrderId}`,
      }
    };

    const midtransRes = await fetch("https://app.sandbox.midtrans.com/snap/v1/transactions", {
      method: "POST",
      headers: {
        "Accept": "application/json",
        "Content-Type": "application/json",
        "Authorization": `Basic ${authString}`
      },
      body: JSON.stringify(midtransPayload)
    });

    if (!midtransRes.ok) {
      const errData = await midtransRes.text();
      console.error("Midtrans Error:", errData);
      return { success: false, error: "Gagal menghubungi sistem pembayaran." };
    }

    const midtransData = await midtransRes.json();
    const snapToken = midtransData.token;

    // 3. Update Order with Midtrans Info
    const { error: updateError } = await supabase
      .from("order")
      .update({
        midtrans_order_id: midtransOrderId,
        snap_token: snapToken
      })
      .eq("id", orderId);

    if (updateError) {
      console.error("Update Order Error:", updateError);
      // We still return success because Midtrans is ready, 
      // but we might lose reference. Best to return error here.
      return { success: false, error: "Gagal mengupdate pesanan dengan data pembayaran." };
    }

    return { 
      success: true, 
      snapToken,
      orderId
    };

  } catch (error: any) {
    console.error("Checkout Exception:", error);
    return { success: false, error: error.message || "Terjadi kesalahan sistem." };
  }
}
