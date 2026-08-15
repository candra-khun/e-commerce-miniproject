"use client";

import { useCartStore } from "@/lib/store/cartStore";
import { useEffect, useState } from "react";
import { processCheckout } from "@/app/actions/checkout";
import { useRouter } from "next/navigation";

// Extend window object for Midtrans snap
declare global {
  interface Window {
    snap: any;
  }
}

export default function CheckoutForm({ midtransClientKey }: { midtransClientKey: string }) {
  const { items, clearCart } = useCartStore();
  const [mounted, setMounted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();

  // Load Midtrans Snap Script
  useEffect(() => {
    setMounted(true);

    const scriptUrl = "https://app.sandbox.midtrans.com/snap/snap.js";
    if (document.querySelector(`script[src="${scriptUrl}"]`)) return;

    const script = document.createElement("script");
    script.src = scriptUrl;
    script.setAttribute("data-client-key", midtransClientKey);
    script.async = true;
    document.body.appendChild(script);

    return () => {
      if (script.parentNode) {
        script.parentNode.removeChild(script);
      }
    };
  }, [midtransClientKey]);

  if (!mounted) return null;

  if (items.length === 0) {
    return (
      <div className="bg-white p-8 rounded-2xl shadow-sm text-center border">
        <h2 className="text-xl font-bold text-gray-900 mb-4">Keranjang Kosong</h2>
        <p className="text-gray-500 mb-6">Silakan pilih produk terlebih dahulu sebelum melakukan checkout.</p>
        <button
          onClick={() => router.push("/")}
          className="bg-indigo-600 text-white px-6 py-3 rounded-xl font-bold hover:bg-indigo-700 transition-colors"
        >
          Kembali Belanja
        </button>
      </div>
    );
  }

  const totalAmount = items.reduce((total, item) => total + item.price * item.quantity, 0);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    const formData = new FormData(e.currentTarget);
    
    // Call server action
    const actionResult = await processCheckout(formData, items);

    if (!actionResult.success) {
      setError(actionResult.error || "Gagal memproses pesanan.");
      setLoading(false);
      return;
    }

    if (actionResult.snapToken && window.snap) {
      window.snap.pay(actionResult.snapToken, {
        onSuccess: function (midtransResult: any) {
          clearCart();
          router.push(`/checkout/success?order_id=${actionResult.orderId}`);
        },
        onPending: function (midtransResult: any) {
          clearCart();
          router.push(`/checkout/success?order_id=${actionResult.orderId}`);
        },
        onError: function (midtransResult: any) {
          setError("Pembayaran gagal. Silakan coba lagi.");
          setLoading(false);
        },
        onClose: function () {
          setLoading(false);
        }
      });
    } else {
      setError("Sistem pembayaran (Midtrans) belum siap. Pastikan koneksi internet stabil.");
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col lg:flex-row gap-8">
      {/* Form Kiri */}
      <div className="flex-1">
        <div className="bg-white p-6 sm:p-8 rounded-2xl shadow-sm border border-gray-100">
          <h2 className="text-xl font-bold text-gray-900 mb-6">Informasi Pemesan</h2>
          
          {error && (
            <div className="mb-6 p-4 bg-red-50 text-red-700 rounded-xl border border-red-100 text-sm">
              {error}
            </div>
          )}

          <form id="checkout-form" onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label htmlFor="name" className="block text-sm font-medium text-gray-700 mb-1.5">Nama Lengkap</label>
              <input
                type="text"
                id="name"
                name="name"
                required
                disabled={loading}
                className="w-full px-4 py-3 rounded-xl border-gray-300 border bg-gray-50 text-gray-900 focus:bg-white focus:ring-2 focus:ring-indigo-600 focus:border-indigo-600 transition-colors disabled:opacity-50"
                placeholder="John Doe"
              />
            </div>
            <div>
              <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-1.5">Email</label>
              <input
                type="email"
                id="email"
                name="email"
                required
                disabled={loading}
                className="w-full px-4 py-3 rounded-xl border-gray-300 border bg-gray-50 text-gray-900 focus:bg-white focus:ring-2 focus:ring-indigo-600 focus:border-indigo-600 transition-colors disabled:opacity-50"
                placeholder="john@example.com"
              />
            </div>
            <div>
              <label htmlFor="address" className="block text-sm font-medium text-gray-700 mb-1.5">Alamat Pengiriman</label>
              <textarea
                id="address"
                name="address"
                required
                rows={3}
                disabled={loading}
                className="w-full px-4 py-3 rounded-xl border-gray-300 border bg-gray-50 text-gray-900 focus:bg-white focus:ring-2 focus:ring-indigo-600 focus:border-indigo-600 transition-colors disabled:opacity-50 resize-none"
                placeholder="Jl. Sudirman No. 123..."
              />
            </div>
          </form>
        </div>
      </div>

      {/* Summary Kanan */}
      <div className="lg:w-[400px]">
        <div className="bg-white p-6 sm:p-8 rounded-2xl shadow-sm border border-gray-100 sticky top-24">
          <h2 className="text-xl font-bold text-gray-900 mb-6">Ringkasan Pesanan</h2>
          
          <div className="space-y-4 mb-6 max-h-[40vh] overflow-y-auto pr-2">
            {items.map((item) => (
              <div key={item.id} className="flex gap-4">
                <div className="w-16 h-16 bg-gray-100 rounded-lg flex-shrink-0 overflow-hidden">
                  {item.img ? (
                     <img src={item.img} alt={item.name} className="w-full h-full object-cover" />
                  ) : (
                     <div className="w-full h-full flex items-center justify-center text-[10px] text-gray-400">No Img</div>
                  )}
                </div>
                <div className="flex-1 min-w-0 flex flex-col justify-between">
                  <h4 className="text-sm font-bold text-gray-900 truncate">{item.name}</h4>
                  <div className="flex justify-between items-end">
                    <span className="text-sm text-gray-500">{item.quantity} x Rp {item.price.toLocaleString("id-ID")}</span>
                    <span className="text-sm font-bold text-gray-900">Rp {(item.price * item.quantity).toLocaleString("id-ID")}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="border-t pt-4 mb-6">
            <div className="flex justify-between items-center mb-2">
              <span className="text-gray-600">Subtotal</span>
              <span className="font-semibold text-gray-900">Rp {totalAmount.toLocaleString("id-ID")}</span>
            </div>
            <div className="flex justify-between items-center mb-2 text-sm text-green-600">
              <span>Pengiriman</span>
              <span>Gratis</span>
            </div>
            <div className="flex justify-between items-center mt-4 pt-4 border-t">
              <span className="text-lg font-bold text-gray-900">Total</span>
              <span className="text-2xl font-extrabold text-indigo-600">Rp {totalAmount.toLocaleString("id-ID")}</span>
            </div>
          </div>

          <button
            form="checkout-form"
            type="submit"
            disabled={loading}
            className={`w-full py-4 rounded-xl font-bold text-white transition-all duration-200 flex items-center justify-center gap-2 ${
              loading 
                ? "bg-gray-400 cursor-not-allowed" 
                : "bg-indigo-600 hover:bg-indigo-700 shadow-lg shadow-indigo-600/30 active:scale-[0.98]"
            }`}
          >
            {loading ? (
              <>
                <svg className="animate-spin -ml-1 mr-2 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                Memproses...
              </>
            ) : "Bayar Sekarang"}
          </button>
          
          <div className="mt-4 text-center">
            <span className="text-xs text-gray-400 flex items-center justify-center gap-1">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"/></svg>
              Pembayaran Aman via Midtrans
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
