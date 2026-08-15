"use server";

import { createClient } from "@/lib/supabase/server";

export interface DashboardFilters {
  status?: string;
  dateFrom?: string;
  dateTo?: string;
}

export async function getDashboardData(filters: DashboardFilters = {}) {
  const supabase = await createClient();

  let query = supabase
    .from("order")
    .select(`
      *,
      order_items:order_item(
        *,
        product:products(name)
      )
    `)
    .order("updated_at", { ascending: false });

  // Apply server-side filters
  if (filters.status) {
    query = query.eq("order_status", filters.status);
  }
  if (filters.dateFrom) {
    query = query.gte("updated_at", `${filters.dateFrom}T00:00:00.000Z`);
  }
  if (filters.dateTo) {
    query = query.lte("updated_at", `${filters.dateTo}T23:59:59.999Z`);
  }

  const { data: orders, error } = await query;

  if (error || !orders) {
    console.error("Gagal mengambil data dashboard:", JSON.stringify(error, null, 2), error?.message, error?.hint);
    return {
      totalSales: 0,
      totalOrders: 0,
      bestSellingProduct: "-",
      salesTrend: [],
      recentOrders: []
    };
  }

  // Hitung Total Penjualan & Total Order
  let totalSales = 0;
  let totalOrders = orders.length;
  
  // Hitung Produk Terlaris
  const productSalesMap: Record<string, { name: string; quantity: number }> = {};
  
  // Tren Penjualan Harian
  const dailySalesMap: Record<string, number> = {};

  orders.forEach(order => {
    // Aggregasi hanya dari pesanan yang sukses/sudah dibayar
    if (order.order_status === "paid" || order.order_status === "completed" || order.order_status === "processing") {
      totalSales += order.total_amount || 0;

      // Group untuk tren (format tanggal YYYY-MM-DD)
      const dateStr = new Date(order.updated_at).toISOString().split('T')[0];
      if (!dailySalesMap[dateStr]) {
        dailySalesMap[dateStr] = 0;
      }
      dailySalesMap[dateStr] += order.total_amount || 0;

      // Hitung produk
      order.order_items?.forEach((item: any) => {
        const prodId = item.product_id;
        const prodName = item.product?.name || "Unknown";
        if (!productSalesMap[prodId]) {
          productSalesMap[prodId] = { name: prodName, quantity: 0 };
        }
        productSalesMap[prodId].quantity += item.quantity;
      });
    }
  });

  // Cari produk terlaris
  let bestSellingProduct = "-";
  let maxQty = 0;
  for (const [id, data] of Object.entries(productSalesMap)) {
    if (data.quantity > maxQty) {
      maxQty = data.quantity;
      bestSellingProduct = data.name;
    }
  }

  // Format array untuk Recharts tren penjualan (urutkan berdasarkan tanggal lama ke baru)
  const salesTrend = Object.keys(dailySalesMap)
    .sort()
    .map(date => ({
      date,
      total: dailySalesMap[date]
    }));

  return {
    totalSales,
    totalOrders,
    bestSellingProduct,
    salesTrend,
    recentOrders: orders // Kirimkan semua order untuk tabel, karena pagination bisa di-handle di klien atau biarkan saja (mini e-commerce)
  };
}
