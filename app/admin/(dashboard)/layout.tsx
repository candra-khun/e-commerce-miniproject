import { createClient } from "@/lib/supabase/server";
import AdminSidebar from "@/components/admin/AdminSidebar";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  const email = user?.email ?? "";

  return (
    <div className="flex flex-col md:flex-row min-h-screen bg-gray-50 font-sans">
      <AdminSidebar email={email} />
      {/* On mobile, add padding-top so the fixed header doesn't cover content */}
      <div className="flex-1 overflow-x-hidden pt-16 md:pt-0">
        {children}
      </div>
    </div>
  );
}
