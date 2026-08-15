import { OrderStatus, TransactionStatus } from "@/lib/types";

export function mapTransactionStatusToOrderStatus(txStatus: string): OrderStatus {
  switch (txStatus) {
    case "capture":
    case "settlement":
      return "paid";
    case "pending":
      return "awaiting_payment";
    case "deny":
    case "cancel":
    case "expire":
      return "failed";
    case "refund":
      return "cancelled";
    default:
      return "pending";
  }
}

export function isValidTransactionStatus(status: string): status is TransactionStatus {
  const validStatuses: TransactionStatus[] = [
    "capture",
    "settlement",
    "pending",
    "deny",
    "cancel",
    "expire",
    "refund",
  ];
  return validStatuses.includes(status as TransactionStatus);
}
