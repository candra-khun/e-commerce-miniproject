import { SupabaseClient } from "@supabase/supabase-js";

export class InventoryService {
  constructor(private supabase: SupabaseClient) {}

  async decrementStock(productId: string, quantity: number): Promise<void> {
    const { error } = await this.supabase.rpc("decrement_stock", {
      p_product_id: productId,
      p_quantity: quantity,
    });

    if (error) {
      throw new Error(`Failed to decrement stock for product ${productId}: ${error.message}`);
    }
  }
}
