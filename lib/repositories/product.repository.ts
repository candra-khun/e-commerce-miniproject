import { SupabaseClient } from "@supabase/supabase-js";
import { Product, ProductInsert, ProductUpdate } from "@/lib/types";

export class ProductRepository {
  constructor(private supabase: SupabaseClient) {}

  async getAll(from: number, to: number): Promise<{ products: Product[]; total: number }> {
    const { data, error, count } = await this.supabase
      .from("products")
      .select("*", { count: "exact" })
      .order("created_at", { ascending: false })
      .range(from, to);

    if (error) throw new Error(error.message);
    return { products: data ?? [], total: count ?? 0 };
  }

  async getById(id: string): Promise<Product | null> {
    const { data, error } = await this.supabase
      .from("products")
      .select("*")
      .eq("id", id)
      .single();

    if (error) return null;
    return data;
  }

  async create(product: ProductInsert): Promise<Product> {
    const { data, error } = await this.supabase
      .from("products")
      .insert(product)
      .select()
      .single();

    if (error) throw new Error(error.message);
    return data;
  }

  async update(id: string, updates: ProductUpdate): Promise<Product> {
    const { data, error } = await this.supabase
      .from("products")
      .update(updates)
      .eq("id", id)
      .select()
      .single();

    if (error) throw new Error(error.message);
    return data;
  }

  async delete(id: string): Promise<void> {
    const { error } = await this.supabase
      .from("products")
      .delete()
      .eq("id", id);

    if (error) throw new Error(error.message);
  }
}
