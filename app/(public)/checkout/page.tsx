import CheckoutForm from "./CheckoutForm";

export default function CheckoutPage() {
  const midtransClientKey = process.env.MIDTRANS_CLIENT_KEY;

  if (!midtransClientKey) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 p-4">
        <div className="bg-white p-6 rounded-xl shadow-sm text-center border">
          <p className="text-red-500 font-bold mb-2">Konfigurasi Error</p>
          <p className="text-gray-600 text-sm">MIDTRANS_CLIENT_KEY belum diatur.</p>
        </div>
      </div>
    );
  }

  return (
    <main className="min-h-screen bg-gray-50 py-12">
      <div className="container mx-auto px-4 max-w-4xl">
        <h1 className="text-3xl font-extrabold text-gray-900 mb-8 tracking-tight">
          Checkout
        </h1>
        <CheckoutForm midtransClientKey={midtransClientKey} />
      </div>
    </main>
  );
}
