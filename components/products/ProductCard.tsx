"use client";

import { Product } from "@/lib/types";
import { useCartStore } from "@/lib/store/cartStore";

interface ProductCardProps {
  product: Product;
}

export default function ProductCard({ product }: ProductCardProps) {
  const { addItem } = useCartStore();
  const isOutOfStock = product.stok === 0;

  const handleAddToCart = () => {
    addItem(product);
  };

  return (
    <div className="group relative flex flex-col overflow-hidden rounded-3xl bg-white border border-gray-100 shadow-sm transition-all hover:shadow-2xl hover:shadow-indigo-500/10 hover:-translate-y-1.5 duration-300">
      {/* Image Container */}
      <div className="aspect-[4/3] w-full overflow-hidden bg-gray-50/50 relative">
        {product.img ? (
          <img
            src={product.img}
            alt={product.name}
            className="h-full w-full object-cover object-center transition-transform duration-700 group-hover:scale-110"
            loading="lazy"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center bg-gray-100/50">
            <svg className="w-10 h-10 text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
          </div>
        )}
        
        {/* Out of stock badge */}
        {isOutOfStock && (
          <div className="absolute top-4 right-4 rounded-full bg-red-500/95 px-3 py-1.5 text-xs font-bold tracking-wide text-white shadow-lg shadow-red-500/30 backdrop-blur-md">
            Stok Habis
          </div>
        )}
      </div>

      {/* Content Container */}
      <div className="flex flex-1 flex-col p-6">
        <h3 className="text-lg font-bold text-gray-900 line-clamp-1 group-hover:text-indigo-600 transition-colors">
          {product.name}
        </h3>
        <p className="mt-2 text-sm text-gray-500 line-clamp-2 flex-1 leading-relaxed">
          {product.description}
        </p>
        
        <div className="mt-6 flex items-center justify-between">
          <div className="flex flex-col">
            <span className="text-xs text-gray-400 font-medium uppercase tracking-wider mb-0.5">Harga</span>
            <p className="text-xl font-extrabold text-indigo-600">
              Rp {product.price.toLocaleString("id-ID")}
            </p>
          </div>
          <div className="flex flex-col items-end">
            <span className="text-xs text-gray-400 font-medium uppercase tracking-wider mb-0.5">Stok</span>
            <span className="text-sm font-semibold text-gray-700 bg-gray-100 px-3 py-1 rounded-lg">
              {product.stok}
            </span>
          </div>
        </div>

        {/* Action Button */}
        <button
          onClick={handleAddToCart}
          disabled={isOutOfStock}
          className={`mt-6 w-full rounded-2xl px-4 py-3.5 text-sm font-bold transition-all duration-300 active:scale-[0.98] ${
            isOutOfStock
              ? "bg-gray-100 text-gray-400 cursor-not-allowed"
              : "bg-gray-900 text-white hover:bg-indigo-600 shadow-md hover:shadow-indigo-500/25"
          }`}
        >
          {isOutOfStock ? "Tidak Tersedia" : "Tambah ke Keranjang"}
        </button>
      </div>
    </div>
  );
}
