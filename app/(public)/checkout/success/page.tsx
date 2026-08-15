import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { syncOrderStatus } from "@/app/actions/syncOrder";

export default async function CheckoutSuccessPage(props: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>
}) {
  const searchParams = await props.searchParams;
  let orderId = searchParams?.order_id as string | undefined;

  // Jika orderId berasal dari redirect Midtrans (berawalan ORDER-)
  // Kita harus mencari UUID aslinya di database
  if (orderId && orderId.startsWith("ORDER-")) {
    const supabase = await createClient();
    const { data } = await supabase
      .from("order")
      .select("id")
      .eq("midtrans_order_id", orderId)
      .single();
      
    if (data) {
      orderId = data.id;
    }
  }

  // Tarik pembaruan status terbaru dari Midtrans API
  // Sebagai cadangan (fallback) jika Webhook gagal atau berjalan di localhost tanpa tunnel
  if (orderId && !orderId.startsWith("ORDER-")) {
    await syncOrderStatus(orderId);
  }

  return (
    <main className="min-h-screen bg-gray-50 py-16 px-4 flex items-center justify-center">
      <div className="bg-white p-8 sm:p-12 rounded-3xl shadow-sm border border-gray-100 max-w-lg w-full text-center">
        <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
          <svg className="w-10 h-10 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
          </svg>
        </div>
        
        <h1 className="text-3xl font-extrabold text-gray-900 mb-2">
          Pesanan Berhasil!
        </h1>
        
        <p className="text-gray-600 mb-6 leading-relaxed">
          Terima kasih telah berbelanja di MiniStore. Pesanan Anda sedang kami proses.
        </p>

        {orderId && (
          <div className="bg-gray-50 rounded-xl p-4 mb-8 border border-gray-100">
            <span className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1">
              ID Pesanan
            </span>
            <span className="font-mono text-indigo-600 font-bold">
              {orderId}
            </span>
          </div>
        )}

        <Link
          href={orderId ? `/order/${orderId}/status` : "/"}
          className="inline-flex items-center justify-center w-full bg-indigo-600 text-white px-6 py-4 rounded-xl font-bold hover:bg-indigo-700 transition-colors shadow-lg shadow-indigo-600/30"
        >
          {orderId ? "Lacak Status Pesanan" : "Kembali ke Beranda"}
        </Link>
      </div>
    </main>
  );
}
