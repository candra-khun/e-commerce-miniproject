"use server";

import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";

const PAGE_SIZE = 10;

// ── Queries ──────────────────────────────────────────────────────

export async function getProducts(page = 1) {
  const supabase = await createClient();
  const from = (page - 1) * PAGE_SIZE;
  const to = from + PAGE_SIZE - 1;

  const { data, error, count } = await supabase
    .from("products")
    .select("*", { count: "exact" })
    .order("created_at", { ascending: false })
    .range(from, to);

  if (error) throw new Error(error.message);
  return { products: data ?? [], total: count ?? 0, pageSize: PAGE_SIZE };
}

import { createClient as createSupabaseClient } from "@supabase/supabase-js";

// ── Image Upload ──────────────────────────────────────────────────

export async function uploadProductImage(file: File): Promise<string | null> {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
  const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY!;
  const supabase = createSupabaseClient(supabaseUrl, supabaseServiceKey);

  const ext = file.name.split(".").pop();
  const fileName = `${Date.now()}-${Math.random().toString(36).slice(2)}.${ext}`;

  try {
    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    const { error } = await supabase.storage
      .from("product-images")
      .upload(fileName, buffer, {
        contentType: file.type,
        upsert: false
      });

    if (error) {
      console.error("Upload error:", error.message);
      return null;
    }

    const { data: urlData } = supabase.storage
      .from("product-images")
      .getPublicUrl(fileName);

    return urlData.publicUrl;
  } catch (err) {
    console.error("Upload exception:", err);
    return null;
  }
}

// ── Create ────────────────────────────────────────────────────────

export async function createProduct(formData: FormData) {
  const supabase = await createClient();

  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { error: "Unauthorized" };

  // Get admin id
  const { data: adminRow, error: adminErr } = await supabase
    .from("admin")
    .select("id")
    .eq("id", user.id)
    .single();

  if (adminErr || !adminRow) return { error: "Not an admin" };

  const name = (formData.get("name") as string)?.trim();
  const price = parseFloat(formData.get("price") as string);
  const stok = parseInt(formData.get("stok") as string, 10);
  const description = (formData.get("description") as string)?.trim() || null;
  const imageFile = formData.get("image") as File | null;

  // ── Server-Side Validation ──────────────────────────────
  if (!name || name.length < 2) {
    return { error: "Nama produk minimal 2 karakter." };
  }
  if (name.length > 200) {
    return { error: "Nama produk terlalu panjang (maks 200 karakter)." };
  }
  if (isNaN(price) || price < 0) {
    return { error: "Harga tidak valid." };
  }
  if (price > 1_000_000_000) {
    return { error: "Harga melebihi batas maksimum." };
  }
  if (isNaN(stok) || stok < 0) {
    return { error: "Stok tidak valid." };
  }
  if (stok > 100_000) {
    return { error: "Stok melebihi batas maksimum (100.000)." };
  }
  if (imageFile && imageFile.size > 5 * 1024 * 1024) {
    return { error: "Ukuran gambar terlalu besar (maks 5MB)." };
  }
  // ────────────────────────────────────────────────────────

  let imgUrl: string | null = null;
  if (imageFile && imageFile.size > 0) {
    imgUrl = await uploadProductImage(imageFile);
    if (!imgUrl) return { error: "Gagal upload gambar." };
  }

  const { error } = await supabase.from("products").insert({
    admin_id: user.id,
    name,
    price,
    stok,
    description: description || null,
    img: imgUrl,
  });

  if (error) return { error: error.message };

  revalidatePath("/admin/products");
  return { success: true };
}

// ── Update ────────────────────────────────────────────────────────

export async function updateProduct(productId: string, formData: FormData) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { error: "Unauthorized" };

  const name = formData.get("name") as string;
  const price = parseFloat(formData.get("price") as string);
  const stok = parseInt(formData.get("stok") as string, 10);
  const description = formData.get("description") as string | null;
  const imageFile = formData.get("image") as File | null;

  if (!name || isNaN(price) || isNaN(stok)) {
    return { error: "Data tidak lengkap." };
  }

  const updates: Record<string, any> = { name, price, stok, description: description || null };

  if (imageFile && imageFile.size > 0) {
    const imgUrl = await uploadProductImage(imageFile);
    if (!imgUrl) return { error: "Gagal upload gambar." };
    updates.img = imgUrl;
  }

  const { error } = await supabase
    .from("products")
    .update(updates)
    .eq("id", productId);

  if (error) return { error: error.message };

  revalidatePath("/admin/products");
  return { success: true };
}

// ── Delete ────────────────────────────────────────────────────────

export async function deleteProduct(productId: string) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { error: "Unauthorized" };

  const { error } = await supabase
    .from("products")
    .delete()
    .eq("id", productId);

  if (error) return { error: error.message };

  revalidatePath("/admin/products");
  return { success: true };
}
