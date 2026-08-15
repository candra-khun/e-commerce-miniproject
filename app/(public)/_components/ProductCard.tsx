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
    <div className="group relative flex flex-col overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-gray-200 transition-all hover:shadow-xl hover:-translate-y-1 duration-300">
      {/* Image Container */}
      <div className="aspect-[4/3] w-full overflow-hidden bg-gray-50 relative">
        {product.img ? (
          <img
            src={product.img}
            alt={product.name}
            className="h-full w-full object-cover object-center transition-transform duration-700 group-hover:scale-105"
            loading="lazy"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center bg-gray-100">
            <span className="text-gray-400 text-sm">Tidak ada gambar</span>
          </div>
        )}
        
        {/* Out of stock badge */}
        {isOutOfStock && (
          <div className="absolute top-3 right-3 rounded-full bg-red-500/90 px-3 py-1 text-xs font-bold text-white shadow-sm backdrop-blur-sm">
            Habis
          </div>
        )}
      </div>

      {/* Content Container */}
      <div className="flex flex-1 flex-col p-5">
        <h3 className="text-lg font-bold text-gray-900 line-clamp-1">
          {product.name}
        </h3>
        <p className="mt-1.5 text-sm text-gray-500 line-clamp-2 flex-1 leading-relaxed">
          {product.description}
        </p>
        
        <div className="mt-5 flex items-center justify-between">
          <p className="text-xl font-extrabold text-indigo-600">
            Rp {product.price.toLocaleString("id-ID")}
          </p>
          <span className="text-xs text-gray-600 font-medium bg-gray-100 px-2.5 py-1 rounded-md ring-1 ring-inset ring-gray-200">
            Stok: {product.stok}
          </span>
        </div>

        {/* Action Button */}
        <button
          onClick={handleAddToCart}
          disabled={isOutOfStock}
          className={`mt-6 w-full rounded-xl px-4 py-3 text-sm font-bold transition-all duration-200 active:scale-[0.98] ${
            isOutOfStock
              ? "bg-gray-100 text-gray-400 cursor-not-allowed"
              : "bg-indigo-600 text-white hover:bg-indigo-700 shadow-md hover:shadow-indigo-500/25"
          }`}
        >
          {isOutOfStock ? "Stok Habis" : "Tambah ke Keranjang"}
        </button>
      </div>
    </div>
  );
}
