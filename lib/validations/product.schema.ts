import { z } from "zod";

export const productFormSchema = z.object({
  name: z.string()
    .trim()
    .min(2, "Nama produk minimal 2 karakter.")
    .max(200, "Nama produk terlalu panjang (maks 200 karakter)."),
  price: z.number()
    .min(0, "Harga tidak boleh negatif.")
    .max(1_000_000_000, "Harga melebihi batas maksimum."),
  stok: z.number()
    .int()
    .min(0, "Stok tidak boleh negatif.")
    .max(100_000, "Stok melebihi batas maksimum (100.000)."),
  description: z.string().trim().max(1000, "Deskripsi terlalu panjang.").nullable().optional(),
});
