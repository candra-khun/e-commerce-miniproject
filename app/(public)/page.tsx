import { createClient } from "@/lib/supabase/server";
import { Product } from "@/lib/types";
import ProductCard from "@/components/products/ProductCard";

export default async function HomePage() {
  const supabase = await createClient();
  
  // Fetch products from database
  const { data: products, error } = await supabase
    .from("products")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) {
    console.error("Error fetching products:", error);
    return (
      <div className="flex min-h-screen items-center justify-center bg-gray-50">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-900">Oops!</h2>
          <p className="mt-2 text-gray-600">Gagal memuat produk. Silakan coba lagi nanti.</p>
        </div>
      </div>
    );
  }

  return (
    <main className="min-h-screen bg-gray-50/50">
      <div className="container mx-auto px-4 py-16 sm:px-6 lg:px-8">
        {/* Header Section */}
        <div className="mb-16 text-center">
          <h1 className="text-4xl font-extrabold tracking-tight text-gray-900 sm:text-5xl mb-4">
            E-Commerce Mini
          </h1>
          <p className="text-lg text-gray-600 max-w-2xl mx-auto">
            Temukan berbagai produk berkualitas dengan pengalaman belanja yang mudah, cepat, dan tanpa ribet.
          </p>
        </div>

        {/* Product Grid */}
        {products && products.length > 0 ? (
          <div className="grid grid-cols-1 gap-y-10 gap-x-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 xl:gap-x-8">
            {products.map((product: Product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        ) : (
          <div className="text-center py-20">
            <p className="text-gray-500 text-lg">Belum ada produk yang tersedia.</p>
          </div>
        )}
      </div>
    </main>
  );
}
