import { SupabaseClient } from "@supabase/supabase-js";
import { ProductRepository } from "@/lib/repositories/product.repository";
import { Product, ProductInsert, ProductUpdate } from "@/lib/types";
import { productFormSchema } from "@/lib/validations/product.schema";

export class ProductService {
  private repo: ProductRepository;

  constructor(private supabase: SupabaseClient) {
    this.repo = new ProductRepository(supabase);
  }

  async listProducts(page = 1, pageSize = 10) {
    const from = (page - 1) * pageSize;
    const to = from + pageSize - 1;
    return this.repo.getAll(from, to);
  }

  async getProduct(id: string) {
    return this.repo.getById(id);
  }

  async createProduct(adminId: string, formData: FormData) {
    const name = (formData.get("name") as string)?.trim();
    const price = parseFloat(formData.get("price") as string);
    const stok = parseInt(formData.get("stok") as string, 10);
    const description = (formData.get("description") as string)?.trim() || null;
    const imageFile = formData.get("image") as File | null;

    // Validate
    const validation = productFormSchema.safeParse({ name, price, stok, description });
    if (!validation.success) {
      return { error: validation.error.issues[0].message };
    }

    if (imageFile && imageFile.size > 5 * 1024 * 1024) {
      return { error: "Ukuran gambar terlalu besar (maks 5MB)." };
    }

    let imgUrl: string | null = null;
    if (imageFile && imageFile.size > 0) {
      imgUrl = await this.uploadImage(imageFile);
      if (!imgUrl) return { error: "Gagal upload gambar." };
    }

    try {
      const newProduct = await this.repo.create({
        admin_id: adminId,
        name,
        price,
        stok,
        description,
        img: imgUrl,
      });
      return { success: true, product: newProduct };
    } catch (err: any) {
      return { error: err.message };
    }
  }

  async updateProduct(id: string, formData: FormData) {
    const name = (formData.get("name") as string)?.trim();
    const price = parseFloat(formData.get("price") as string);
    const stok = parseInt(formData.get("stok") as string, 10);
    const description = (formData.get("description") as string)?.trim() || null;
    const imageFile = formData.get("image") as File | null;

    // Validate
    const validation = productFormSchema.safeParse({ name, price, stok, description });
    if (!validation.success) {
      return { error: validation.error.issues[0].message };
    }

    if (imageFile && imageFile.size > 5 * 1024 * 1024) {
      return { error: "Ukuran gambar terlalu besar (maks 5MB)." };
    }

    const updates: ProductUpdate = { name, price, stok, description };

    if (imageFile && imageFile.size > 0) {
      const imgUrl = await this.uploadImage(imageFile);
      if (!imgUrl) return { error: "Gagal upload gambar." };
      updates.img = imgUrl;
    }

    try {
      const updated = await this.repo.update(id, updates);
      return { success: true, product: updated };
    } catch (err: any) {
      return { error: err.message };
    }
  }

  async deleteProduct(id: string) {
    try {
      await this.repo.delete(id);
      return { success: true };
    } catch (err: any) {
      return { error: err.message };
    }
  }

  private async uploadImage(file: File): Promise<string | null> {
    const ext = file.name.split(".").pop();
    const fileName = `${Date.now()}-${Math.random().toString(36).slice(2)}.${ext}`;

    try {
      const arrayBuffer = await file.arrayBuffer();
      const buffer = Buffer.from(arrayBuffer);

      const { error } = await this.supabase.storage
        .from("product-images")
        .upload(fileName, buffer, {
          contentType: file.type,
          upsert: false,
        });

      if (error) {
        console.error("Storage upload error:", error.message);
        return null;
      }

      const { data: urlData } = this.supabase.storage
        .from("product-images")
        .getPublicUrl(fileName);

      return urlData.publicUrl;
    } catch (err) {
      console.error("Image upload exception:", err);
      return null;
    }
  }
}
