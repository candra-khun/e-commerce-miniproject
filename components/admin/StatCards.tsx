import React from "react";

interface StatCardsProps {
  totalSales: number;
  totalOrders: number;
  bestSellingProduct: string;
}

export default function StatCards({ totalSales, totalOrders, bestSellingProduct }: StatCardsProps) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8 font-sans">
      
      {/* Total Penjualan */}
      <div className="bg-white p-6 rounded-3xl shadow-sm border border-gray-100 flex items-center gap-5 transition-all hover:shadow-xl hover:shadow-green-500/10 hover:-translate-y-1">
        <div className="w-16 h-16 bg-green-50/80 rounded-2xl flex items-center justify-center flex-shrink-0 text-green-600 ring-1 ring-inset ring-green-500/20">
          <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
        </div>
        <div>
          <p className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-1">Total Penjualan</p>
          <h3 className="text-3xl font-black text-gray-900 tracking-tight">Rp {totalSales.toLocaleString("id-ID")}</h3>
        </div>
      </div>

      {/* Jumlah Order */}
      <div className="bg-white p-6 rounded-3xl shadow-sm border border-gray-100 flex items-center gap-5 transition-all hover:shadow-xl hover:shadow-indigo-500/10 hover:-translate-y-1">
        <div className="w-16 h-16 bg-indigo-50/80 rounded-2xl flex items-center justify-center flex-shrink-0 text-indigo-600 ring-1 ring-inset ring-indigo-500/20">
          <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
          </svg>
        </div>
        <div>
          <p className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-1">Jumlah Order</p>
          <h3 className="text-3xl font-black text-gray-900 tracking-tight">{totalOrders}</h3>
        </div>
      </div>

      {/* Produk Terlaris */}
      <div className="bg-white p-6 rounded-3xl shadow-sm border border-gray-100 flex items-center gap-5 transition-all hover:shadow-xl hover:shadow-orange-500/10 hover:-translate-y-1">
        <div className="w-16 h-16 bg-orange-50/80 rounded-2xl flex items-center justify-center flex-shrink-0 text-orange-600 ring-1 ring-inset ring-orange-500/20">
          <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M11.049 2.927c.3-.921 1.603-.921 1.902 0l1.519 4.674a1 1 0 00.95.69h4.915c.969 0 1.371 1.24.588 1.81l-3.976 2.888a1 1 0 00-.363 1.118l1.518 4.674c.3.922-.755 1.688-1.538 1.118l-3.976-2.888a1 1 0 00-1.176 0l-3.976 2.888c-.783.57-1.838-.197-1.538-1.118l1.518-4.674a1 1 0 00-.363-1.118l-3.976-2.888c-.784-.57-.38-1.81.588-1.81h4.914a1 1 0 00.951-.69l1.519-4.674z" />
          </svg>
        </div>
        <div className="overflow-hidden flex-1">
          <p className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-1">Produk Terlaris</p>
          <h3 className="text-xl font-bold text-gray-900 tracking-tight truncate" title={bestSellingProduct}>
            {bestSellingProduct}
          </h3>
        </div>
      </div>

    </div>
  );
}
