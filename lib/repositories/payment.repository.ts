import { SupabaseClient } from "@supabase/supabase-js";
import { Payment, PaymentInsert, PaymentUpdate } from "@/lib/types";

export class PaymentRepository {
  constructor(private supabase: SupabaseClient) {}

  async getByMidtransTransactionId(transactionId: string): Promise<Payment | null> {
    const { data, error } = await this.supabase
      .from("payment")
      .select("*")
      .eq("midtrans_transaction_id", transactionId)
      .single();

    if (error) return null;
    return data;
  }

  async create(payment: PaymentInsert): Promise<Payment> {
    const { data, error } = await this.supabase
      .from("payment")
      .insert(payment)
      .select()
      .single();

    if (error) throw new Error(error.message);
    return data;
  }

  async update(id: string, updates: PaymentUpdate): Promise<Payment> {
    const { data, error } = await this.supabase
      .from("payment")
      .update(updates)
      .eq("id", id)
      .select()
      .single();

    if (error) throw new Error(error.message);
    return data;
  }
}
