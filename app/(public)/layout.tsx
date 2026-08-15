import Navbar from "@/components/ui/Navbar";
import CartDrawer from "@/components/cart/CartDrawer";

export default function PublicLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <div className="flex-1">
        {children}
      </div>
      <CartDrawer />
    </div>
  );
}
