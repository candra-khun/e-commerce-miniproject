import { getDashboardData, DashboardFilters } from "@/app/actions/dashboard";
import DashboardRealtimeWrapper from "@/components/admin/DashboardRealtimeWrapper";
import FilterBar from "@/components/admin/FilterBar";

export default async function AdminDashboardPage(props: {
  searchParams: Promise<{ status?: string; from?: string; to?: string }>;
}) {
  const searchParams = await props.searchParams;
  const filters: DashboardFilters = {
    status: searchParams.status || undefined,
    dateFrom: searchParams.from || undefined,
    dateTo: searchParams.to || undefined,
  };

  const initialData = await getDashboardData(filters);

  return (
    <div className="p-4 md:p-8 max-w-[1400px] mx-auto w-full font-sans">
      <div className="mb-8 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold text-gray-900 tracking-tight">Dashboard</h1>
          <p className="text-gray-500 text-sm mt-1.5 font-medium">Ringkasan penjualan dan pesanan masuk secara real-time.</p>
        </div>
      </div>
      
      <div className="bg-white p-5 rounded-2xl shadow-sm border border-gray-100 mb-6">
        <FilterBar currentFilters={filters} />
      </div>

      <DashboardRealtimeWrapper 
        key={JSON.stringify(filters)} 
        initialData={initialData} 
        filters={filters} 
      />
    </div>
  );
}
