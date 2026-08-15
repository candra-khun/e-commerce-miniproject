import { z } from "zod";

export const checkoutFormSchema = z.object({
  name: z.string()
    .trim()
    .min(3, "Nama lengkap minimal 3 karakter.")
    .max(100, "Nama lengkap terlalu panjang (maks 100 karakter)."),
  email: z.string()
    .trim()
    .email("Format email tidak valid.")
    .toLowerCase(),
  address: z.string()
    .trim()
    .min(10, "Alamat minimal 10 karakter.")
    .max(500, "Alamat terlalu panjang (maks 500 karakter)."),
});

export const cartItemSchema = z.object({
  id: z.string().uuid("Product ID tidak valid."),
  name: z.string(),
  price: z.number().positive(),
  quantity: z.number().int().min(1, "Jumlah item minimal 1.").max(999, "Jumlah item maksimal 999."),
});

export const checkoutPayloadSchema = z.object({
  formData: z.instanceof(FormData),
  items: z.array(cartItemSchema)
    .min(1, "Keranjang belanja kosong.")
    .max(20, "Terlalu banyak jenis produk (maksimal 20)."),
});
