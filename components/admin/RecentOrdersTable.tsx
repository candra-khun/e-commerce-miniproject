import React from "react";

interface RecentOrdersTableProps {
  orders: any[];
}

export default function RecentOrdersTable({ orders }: RecentOrdersTableProps) {
  
  const getStatusBadge = (status: string) => {
    switch (status) {
      case "paid":
      case "completed":
        return <span className="px-3 py-1 bg-green-100 text-green-700 rounded-full text-xs font-bold">Lunas</span>;
      case "processing":
        return <span className="px-3 py-1 bg-blue-100 text-blue-700 rounded-full text-xs font-bold">Diproses</span>;
      case "cancelled":
      case "expired":
      case "failed":
        return <span className="px-3 py-1 bg-red-100 text-red-700 rounded-full text-xs font-bold">Gagal</span>;
      default:
        return <span className="px-3 py-1 bg-yellow-100 text-yellow-700 rounded-full text-xs font-bold">Pending</span>;
    }
  };

  return (
    <div className="bg-white rounded-3xl shadow-sm border border-gray-100 overflow-hidden font-sans">
      <div className="p-6 border-b border-gray-100 flex justify-between items-center bg-white">
        <h3 className="text-xl font-bold text-gray-900 tracking-tight">Pesanan Masuk</h3>
        <span className="text-xs font-bold text-indigo-600 bg-indigo-50 px-4 py-1.5 rounded-full uppercase tracking-wider">{orders.length} Transaksi</span>
      </div>
      
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-gray-50/50 border-b border-gray-100">
              <th className="py-4 px-6 font-semibold text-xs text-gray-500 uppercase tracking-wider">Order ID & Waktu</th>
              <th className="py-4 px-6 font-semibold text-xs text-gray-500 uppercase tracking-wider">Pelanggan</th>
              <th className="py-4 px-6 font-semibold text-xs text-gray-500 uppercase tracking-wider">Produk</th>
              <th className="py-4 px-6 font-semibold text-xs text-gray-500 uppercase tracking-wider">Total</th>
              <th className="py-4 px-6 font-semibold text-xs text-gray-500 uppercase tracking-wider text-right">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {orders.length > 0 ? (
              orders.map((order) => {
                const orderDate = new Date(order.updated_at);
                const displayDate = orderDate.toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric" });
                const displayTime = orderDate.toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" });
                
                const productNames = order.order_items?.map((item: any) => `${item.product?.name} (x${item.quantity})`).join(", ");

                return (
                  <tr key={order.id} className="hover:bg-gray-50/80 transition-colors">
                    <td className="py-4 px-6">
                      <div className="font-mono text-xs text-gray-900 bg-gray-100 inline-block px-2 py-1 rounded mb-1 border border-gray-200 truncate max-w-[120px]" title={order.id}>
                        {order.id.split('-')[0]}...
                      </div>
                      <div className="text-xs text-gray-500">{displayDate} - {displayTime}</div>
                    </td>
                    <td className="py-4 px-6">
                      <div className="text-sm font-semibold text-gray-900">{order.customer_name}</div>
                      <div className="text-xs text-gray-500">{order.customer_email}</div>
                    </td>
                    <td className="py-4 px-6">
                      <div className="text-sm text-gray-600 line-clamp-2 max-w-[200px]" title={productNames}>
                        {productNames || "-"}
                      </div>
                    </td>
                    <td className="py-4 px-6">
                      <div className="text-sm font-bold text-gray-900">
                        Rp {(order.total_amount || 0).toLocaleString("id-ID")}
                      </div>
                    </td>
                    <td className="py-4 px-6 text-right">
                      {getStatusBadge(order.order_status)}
                    </td>
                  </tr>
                );
              })
            ) : (
              <tr>
                <td colSpan={5} className="py-12 text-center text-gray-400">
                  Belum ada pesanan yang masuk.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
