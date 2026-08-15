import { createClient } from "@/lib/supabase/server";
import { notFound } from "next/navigation";
import OrderStatusTracker from "./OrderStatusTracker";

export default async function OrderStatusPage(props: {
  params: Promise<{ order_id: string }>
}) {
  const params = await props.params;
  let orderId = params.order_id;
  const supabase = await createClient();

  // If orderId from URL is a midtrans_order_id (starts with ORDER-), find the actual UUID first
  if (orderId.startsWith("ORDER-")) {
    const { data: idData } = await supabase
      .from("order")
      .select("id")
      .eq("midtrans_order_id", orderId)
      .single();
    if (idData) {
      orderId = idData.id;
    } else {
      // Order not found in our DB by Midtrans ID
      notFound();
    }
  }

  // Validate UUID before querying to prevent Postgres 22P02 errors
  const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
  if (!uuidRegex.test(orderId)) {
    notFound();
  }

  // Fetch initial data securely from server using UUID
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
    if (error && error.code !== "PGRST116") {
      console.error("Order fetch error:", JSON.stringify(error));
    } else if (!order && !error) {
      console.error("Order not found: No data returned");
    }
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
