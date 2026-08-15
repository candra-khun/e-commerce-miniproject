import { createClient } from "@/lib/supabase/server";
import { notFound } from "next/navigation";
import OrderStatusTracker from "./OrderStatusTracker";

export default async function OrderStatusPage(props: {
  params: Promise<{ order_id: string }>
}) {
  const params = await props.params;
  const orderId = params.order_id;
  const supabase = await createClient();

  // Fetch initial data securely from server
  const { data: order, error } = await supabase
    .from("order")
    .select(`
      *,
      order_items:order_item(
        *,
        product:products(*)
      )
    `)
    .eq("id", orderId)
    .single();

  if (error || !order) {
    console.error("Order not found:", error);
    notFound();
  }

  return (
    <main className="min-h-screen bg-gray-50/50 py-12">
      <div className="container mx-auto px-4 max-w-3xl">
        <div className="mb-8">
          <h1 className="text-3xl font-extrabold text-gray-900 tracking-tight">
            Status Pesanan
          </h1>
          <p className="text-gray-500 mt-2 font-mono text-sm">
            Order ID: {order.id}
          </p>
        </div>

        <OrderStatusTracker initialOrder={order} />
      </div>
    </main>
  );
}
