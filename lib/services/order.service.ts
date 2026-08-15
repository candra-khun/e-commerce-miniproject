import { SupabaseClient } from "@supabase/supabase-js";
import { OrderRepository } from "@/lib/repositories/order.repository";
import { checkoutFormSchema, cartItemSchema } from "@/lib/validations/order.schema";
import { createMidtransTransaction } from "@/lib/midtrans/client";

export class OrderService {
  private repo: OrderRepository;

  constructor(private supabase: SupabaseClient) {
    this.repo = new OrderRepository(supabase);
  }

  async getOrder(id: string) {
    return this.repo.getById(id);
  }

  async createOrder(formData: FormData, items: any[]) {
    const customer_name = (formData.get("name") as string)?.trim();
    const customer_email = (formData.get("email") as string)?.trim().toLowerCase();
    const customer_address = (formData.get("address") as string)?.trim();

    // 1. Validation
    const formValidation = checkoutFormSchema.safeParse({
      name: customer_name,
      email: customer_email,
      address: customer_address,
    });

    if (!formValidation.success) {
      return { success: false, error: formValidation.error.issues[0].message };
    }

    if (items.length === 0) {
      return { success: false, error: "Keranjang belanja kosong." };
    }
    if (items.length > 20) {
      return { success: false, error: "Terlalu banyak jenis produk (maksimal 20)." };
    }

    for (const item of items) {
      const itemValidation = cartItemSchema.safeParse(item);
      if (!itemValidation.success) {
        return { success: false, error: `Item "${item.name}" tidak valid.` };
      }
    }

    try {
      // 2. Insert order & order items atomically via RPC transaction
      const { order_id, total_amount } = await this.repo.createTransaction({
        customer_name,
        customer_email,
        customer_address,
        items: items.map(item => ({ id: item.id, quantity: item.quantity })),
      });

      // 3. Request snap token from Midtrans
      const midtransOrderId = `ORDER-${order_id.substring(0, 8)}-${Date.now()}`;
      const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || "http://localhost:3000";

      const snapPayload = {
        transaction_details: {
          order_id: midtransOrderId,
          gross_amount: Math.round(total_amount),
        },
        customer_details: {
          first_name: customer_name,
          email: customer_email,
        },
        item_details: items.map(item => ({
          id: item.id,
          price: Math.round(item.price),
          quantity: item.quantity,
          name: item.name.substring(0, 50),
        })),
        callbacks: {
          finish: `${baseUrl}/checkout/success?order_id=${midtransOrderId}`,
          unfinish: `${baseUrl}/checkout/success?order_id=${midtransOrderId}`,
          error: `${baseUrl}/checkout/success?order_id=${midtransOrderId}`,
        },
      };

      const snapData = await createMidtransTransaction(snapPayload);

      // 4. Update order with Midtrans details
      await this.repo.updateMidtransDetails(order_id, midtransOrderId, snapData.token);

      return {
        success: true,
        snapToken: snapData.token,
        orderId: order_id,
      };

    } catch (err: any) {
      console.error("Order creation service error:", err);
      return { success: false, error: err.message || "Gagal memproses transaksi." };
    }
  }
}
