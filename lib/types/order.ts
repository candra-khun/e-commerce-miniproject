import { Product } from "./product";

export type OrderStatus =
  | "pending"
  | "awaiting_payment"
  | "paid"
  | "processing"
  | "completed"
  | "cancelled"
  | "expired"
  | "failed";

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

export type OrderInsert = Omit<Order, "id" | "updated_at"> & {
  id?: string;
  updated_at?: string;
};

export type OrderItemInsert = Omit<OrderItem, "id"> & {
  id?: string;
};

export type OrderUpdate = Partial<Order>;
export type OrderItemUpdate = Partial<OrderItem>;

export interface OrderWithItems extends Order {
  order_items: (OrderItem & { product?: Product })[];
}
