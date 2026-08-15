// =============================================================
// Database Types — mirrors the Supabase schema exactly
// =============================================================
// Column names match the ERD/migration as-is (including
// unconventional spellings like "deskription", "stok",
// "price_at_purches", "pyment_type", "transation_time").
// =============================================================

// ── Row types ────────────────────────────────────────────────

export interface Admin {
  id: string;
  email: string;
  created_at: string;
}

export interface Product {
  id: string;
  admin_id: string;
  name: string;
  stok: number;
  description: string | null;
  price: number;
  img: string | null;
  created_at: string;
}

export type OrderStatus =
  | "pending"
  | "awaiting_payment"
  | "paid"
  | "processing"
  | "completed"
  | "cancelled"
  | "expired";

export interface Order {
  id: string;
  customer_name: string;
  customer_email: string;
  customer_address: string;
  total_amount: number;
  midtrans_order_id: string | null;
  snap_token: string | null;
  order_status: OrderStatus;
  updated_at: string;
}

export interface OrderItem {
  id: string;
  order_id: string;
  product_id: string;
  quantity: number;
  price_at_purchase: number;
  subtotal: number;
}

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

// ── Insert types (omit server-generated fields) ──────────────

export type AdminInsert = Omit<Admin, "id" | "created_at"> & {
  id?: string;
  created_at?: string;
};

export type ProductInsert = Omit<Product, "id" | "created_at"> & {
  id?: string;
  created_at?: string;
};

export type ProductUpdate = Partial<Omit<Product, "id" | "admin_id" | "created_at">>;

export type OrderInsert = Omit<Order, "id" | "updated_at"> & {
  id?: string;
  updated_at?: string;
};

export type OrderItemInsert = Omit<OrderItem, "id"> & {
  id?: string;
};

export type PaymentInsert = Omit<Payment, "id" | "created_at"> & {
  id?: string;
  created_at?: string;
};

// ── Update types (all fields optional) ───────────────────────

export type AdminUpdate = Partial<Admin>;
export type OrderUpdate = Partial<Order>;
export type OrderItemUpdate = Partial<OrderItem>;
export type PaymentUpdate = Partial<Payment>;

// ── Joined / extended types (for queries with relations) ─────

export interface OrderWithItems extends Order {
  order_items: (OrderItem & { product?: Product })[];
}

export interface OrderWithPayments extends Order {
  payments: Payment[];
}

export interface OrderFull extends Order {
  order_items: (OrderItem & { product?: Product })[];
  payments: Payment[];
}
