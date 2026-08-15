"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { getDashboardData, DashboardFilters } from "@/app/actions/dashboard";
import StatCards from "./StatCards";
import SalesChart from "./SalesChart";
import RecentOrdersTable from "./RecentOrdersTable";

interface DashboardData {
  totalSales: number;
  totalOrders: number;
  bestSellingProduct: string;
  salesTrend: any[];
  recentOrders: any[];
}

interface WrapperProps {
  initialData: DashboardData;
  filters?: DashboardFilters;
}

export default function DashboardRealtimeWrapper({ initialData, filters = {} }: WrapperProps) {
  const [data, setData] = useState<DashboardData>(initialData);
  const [isUpdating, setIsUpdating] = useState(false);
  const supabase = createClient();

  useEffect(() => {
    // Subscribe to any changes on the order table
    const channel = supabase
      .channel("admin_dashboard_orders")
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "order",
        },
        async (payload) => {
          console.log("Realtime event received:", payload);
          setIsUpdating(true);
          
          // Refetch fresh aggregated data from the server, respecting active filters
          try {
            const freshData = await getDashboardData(filters);
            setData(freshData);
          } catch (error) {
            console.error("Failed to refetch dashboard data", error);
          } finally {
            // Animasi hijau kecil atau semacamnya (bisa kita atur dengan timeout pendek)
            setTimeout(() => setIsUpdating(false), 1000);
          }
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [supabase]);

  return (
    <div className="relative">
      {/* Indikator Updating Realtime */}
      <div className={`absolute -top-12 right-0 flex items-center gap-2 px-3 py-1.5 rounded-full bg-green-100 text-green-700 text-xs font-bold transition-opacity duration-300 ${isUpdating ? "opacity-100" : "opacity-0"}`}>
        <span className="relative flex h-2 w-2">
          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-500 opacity-75"></span>
          <span className="relative inline-flex rounded-full h-2 w-2 bg-green-600"></span>
        </span>
        Live Update Terdeteksi!
      </div>

      <StatCards 
        totalSales={data.totalSales} 
        totalOrders={data.totalOrders} 
        bestSellingProduct={data.bestSellingProduct} 
      />
      <SalesChart data={data.salesTrend} />
      <RecentOrdersTable orders={data.recentOrders} />
    </div>
  );
}
