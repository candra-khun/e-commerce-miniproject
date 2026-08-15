import { OrderStatus } from "./order";

export type TransactionStatus =
  | "capture"
  | "settlement"
  | "pending"
  | "deny"
  | "cancel"
  | "expire"
  | "refund";

export interface Payment {
  id: string;
  order_id: string;
  midtrans_transaction_id: string | null;
  transaction_status: TransactionStatus;
  payment_type: string | null;
  gross_amount: number;
  transaction_time: string | null;
  raw_response: Record<string, unknown> | null;
  created_at: string;
}

export type PaymentInsert = Omit<Payment, "id" | "created_at"> & {
  id?: string;
  created_at?: string;
};

export type PaymentUpdate = Partial<Payment>;
