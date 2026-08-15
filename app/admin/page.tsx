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
    <div className="p-4 md:p-8 max-w-7xl mx-auto w-full">
      <div className="mb-6">
        <h1 className="text-3xl font-extrabold text-gray-900">Dashboard</h1>
        <p className="text-gray-500 text-sm mt-1">Ringkasan penjualan dan pesanan masuk secara real-time.</p>
      </div>
      <FilterBar currentFilters={filters} />
      <DashboardRealtimeWrapper 
        key={JSON.stringify(filters)} 
        initialData={initialData} 
        filters={filters} 
      />
    </div>
  );
}
