import { OrderStatus, TransactionStatus } from "@/lib/types";

/**
 * Memetakan status transaksi dari Midtrans ke status pesanan internal aplikasi.
 * Sesuai skema database: 'pending', 'awaiting_payment', 'paid', 'processing', 'completed', 'cancelled', 'expired'
 */
export function mapTransactionStatusToOrderStatus(
  midtransStatus: string
): OrderStatus {
  switch (midtransStatus) {
    case "settlement":
    case "capture":
      return "paid";
    
    case "pending":
      return "awaiting_payment";
      
    case "deny":
    case "cancel":
      return "cancelled";
      
    case "expire":
      return "expired";
      
    default:
      // Fallback ke pending jika ada status yang tidak dikenali
      return "pending";
  }
}

/**
 * Validasi apakah status dari webhook midtrans adalah status valid sesuai tipe TransactionStatus
 */
export function isValidTransactionStatus(status: string): status is TransactionStatus {
  const validStatuses: TransactionStatus[] = [
    "capture", "settlement", "pending", "deny", "cancel", "expire", "refund"
  ];
  return validStatuses.includes(status as TransactionStatus);
}
