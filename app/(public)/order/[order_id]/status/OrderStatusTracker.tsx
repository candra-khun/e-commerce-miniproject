"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { OrderFull, OrderStatus } from "@/lib/types";

interface Props {
  initialOrder: any; // We'll pass the joined data here
}

export default function OrderStatusTracker({ initialOrder }: Props) {
  const [order, setOrder] = useState(initialOrder);
  const supabase = createClient();

  useEffect(() => {
    // Subscribe to changes on this specific order
    const channel = supabase
      .channel(`order_status_${order.id}`)
      .on(
        "postgres_changes",
        {
          event: "UPDATE",
          schema: "public",
          table: "order",
          filter: `id=eq.${order.id}`,
        },
        (payload) => {
          console.log("Order updated:", payload);
          setOrder((prev: any) => ({
            ...prev,
            ...payload.new,
          }));
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [order.id, supabase]);

  const status = order.order_status as OrderStatus;

  // Determine Visual State
  let statusColor = "bg-yellow-100 text-yellow-800 border-yellow-200";
  let statusIcon = (
    <svg className="w-8 h-8 text-yellow-600 animate-spin" fill="none" viewBox="0 0 24 24">
      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
    </svg>
  );
  let statusText = "Menunggu Pembayaran";
  let statusDescription = "Segera selesaikan pembayaran Anda agar pesanan dapat diproses.";

  if (status === "paid" || status === "processing" || status === "completed") {
    statusColor = "bg-green-100 text-green-800 border-green-200";
    statusIcon = (
      <svg className="w-8 h-8 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
      </svg>
    );
    statusText = status === "paid" ? "Pembayaran Berhasil" : status === "processing" ? "Sedang Diproses" : "Selesai";
    statusDescription = "Pembayaran telah kami terima. Pesanan Anda sedang dipersiapkan.";
  } else if (status === "cancelled" || status === "expired") {
    statusColor = "bg-red-100 text-red-800 border-red-200";
    statusIcon = (
      <svg className="w-8 h-8 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
      </svg>
    );
    statusText = "Pesanan Dibatalkan";
    statusDescription = "Waktu pembayaran telah habis atau pesanan dibatalkan.";
  }

  return (
    <div className="bg-white p-6 md:p-10 rounded-3xl shadow-sm border border-gray-100">
      
      {/* Header Status */}
      <div className={`p-6 rounded-2xl border flex items-center gap-4 mb-8 ${statusColor} transition-colors duration-500`}>
        <div className="bg-white p-3 rounded-xl shadow-sm">
          {statusIcon}
        </div>
        <div>
          <h2 className="text-xl font-bold">{statusText}</h2>
          <p className="text-sm opacity-90 mt-1">{statusDescription}</p>
        </div>
      </div>

      {/* Rincian Pesanan */}
      <div>
        <h3 className="text-lg font-bold text-gray-900 mb-4 border-b pb-2">Rincian Pesanan</h3>
        
        <div className="space-y-4 mb-6">
          {order.order_items?.map((item: any) => (
            <div key={item.id} className="flex gap-4">
              <div className="w-16 h-16 bg-gray-100 rounded-lg flex-shrink-0 overflow-hidden">
                {item.product?.img ? (
                  <img src={item.product.img} alt={item.product.name} className="w-full h-full object-cover" />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-[10px] text-gray-400">No Img</div>
                )}
              </div>
              <div className="flex-1 flex flex-col justify-between">
                <h4 className="text-sm font-bold text-gray-900">{item.product?.name || 'Produk Dihapus'}</h4>
                <div className="flex justify-between items-end">
                  <span className="text-sm text-gray-500">{item.quantity} x Rp {item.price_at_purchase?.toLocaleString("id-ID")}</span>
                  <span className="text-sm font-bold text-gray-900">Rp {item.subtotal?.toLocaleString("id-ID")}</span>
                </div>
              </div>
            </div>
          ))}
        </div>

        <div className="bg-gray-50 rounded-2xl p-6 border border-gray-100">
          <div className="flex justify-between items-center mb-2 text-sm text-gray-600">
            <span>Subtotal</span>
            <span>Rp {order.total_amount?.toLocaleString("id-ID")}</span>
          </div>
          <div className="flex justify-between items-center mb-4 text-sm text-green-600">
            <span>Pengiriman</span>
            <span>Gratis</span>
          </div>
          <div className="flex justify-between items-center pt-4 border-t border-gray-200">
            <span className="font-bold text-gray-900">Total Pembayaran</span>
            <span className="text-xl font-extrabold text-indigo-600">Rp {order.total_amount?.toLocaleString("id-ID")}</span>
          </div>
        </div>

      </div>
    </div>
  );
}
