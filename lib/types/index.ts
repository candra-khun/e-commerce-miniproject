// Re-export all types for convenient imports
// Usage: import { Product, Order, OrderInsert } from "@/lib/types"

export type {
  // Row types
  Admin,
  Product,
  Order,
  OrderStatus,
  OrderItem,
  Payment,
  TransactionStatus,
  // Insert types
  AdminInsert,
  ProductInsert,
  OrderInsert,
  OrderItemInsert,
  PaymentInsert,
  // Update types
  AdminUpdate,
  ProductUpdate,
  OrderUpdate,
  OrderItemUpdate,
  PaymentUpdate,
  // Joined types
  OrderWithItems,
  OrderWithPayments,
  OrderFull,
} from "./database";
