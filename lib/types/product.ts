export interface Product {
  id: string;
  admin_id: string;
  name: string;
  stok: number;
  description: string | null;
  price: number;
  img: string | null;
  created_at: string;
}

export type ProductInsert = Omit<Product, "id" | "created_at"> & {
  id?: string;
  created_at?: string;
};

export type ProductUpdate = Partial<Omit<Product, "id" | "admin_id" | "created_at">>;
