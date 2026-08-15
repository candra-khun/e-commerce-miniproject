import { getProducts } from "@/app/actions/products";
import ProductsClient from "@/components/admin/ProductsClient";

export default async function AdminProductsPage(props: {
  searchParams: Promise<{ page?: string }>;
}) {
  const searchParams = await props.searchParams;
  const page = Math.max(1, parseInt(searchParams?.page ?? "1", 10));
  const { products, total, pageSize } = await getProducts(page);

  return (
    <div className="p-4 md:p-8 max-w-7xl mx-auto w-full">
      <div className="mb-8">
        <h1 className="text-3xl font-extrabold text-gray-900">Produk</h1>
        <p className="text-gray-500 text-sm mt-1">Kelola semua produk yang dijual di toko.</p>
      </div>
      <ProductsClient
        products={products as any}
        total={total}
        currentPage={page}
        pageSize={pageSize}
      />
    </div>
  );
}
