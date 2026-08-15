import { SupabaseClient } from "@supabase/supabase-js";
import { Order, OrderInsert, OrderUpdate, OrderStatus } from "@/lib/types";

export class OrderRepository {
  constructor(private supabase: SupabaseClient) {}

  async getById(id: string): Promise<Order | null> {
    const { data, error } = await this.supabase
      .from("order")
      .select("*")
      .eq("id", id)
      .single();

    if (error) return null;
    return data;
  }

  async getByMidtransOrderId(midtransOrderId: string): Promise<Order | null> {
    const { data, error } = await this.supabase
      .from("order")
      .select("*")
      .eq("midtrans_order_id", midtransOrderId)
      .single();

    if (error) return null;
    return data;
  }

  async updateStatus(id: string, status: OrderStatus): Promise<void> {
    const { error } = await this.supabase
      .from("order")
      .update({ order_status: status })
      .eq("id", id);

    if (error) throw new Error(error.message);
  }

  async updateMidtransDetails(id: string, midtransOrderId: string, snapToken: string): Promise<void> {
    const { error } = await this.supabase
      .from("order")
      .update({
        midtrans_order_id: midtransOrderId,
        snap_token: snapToken,
      })
      .eq("id", id);

    if (error) throw new Error(error.message);
  }

  async createTransaction(payload: {
    customer_name: string;
    customer_email: string;
    customer_address: string;
    items: { id: string; quantity: number }[];
  }): Promise<{ order_id: string; total_amount: number }> {
    const { data, error } = await this.supabase.rpc("create_order_transaction", {
      p_customer_name: payload.customer_name,
      p_customer_email: payload.customer_email,
      p_customer_address: payload.customer_address,
      p_items: payload.items,
    });

    if (error) throw new Error(error.message);
    return data;
  }
}
