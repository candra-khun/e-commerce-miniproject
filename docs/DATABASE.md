# Database Guidelines

The database runs on Supabase (PostgreSQL). We use Row Level Security (RLS) and stored procedures (RPCs) to enforce security and transaction consistency.

## Schemas & Relationships

- `admin`: Store admin user references.
- `products`: Product catalogs owned by admins.
- `order`: Guest order records.
- `order_item`: Line items mapping orders to products.
- `payment`: Payment transaction records mapped to orders.

## Transaction Consistency

We handle multi-row inserts and operations through Postgres Stored Procedures (RPCs):
- `create_order_transaction`: Creates a guest order, validates product stock availability, and inserts order items atomically in a single database transaction.
- `decrement_stock`: Decrements product stock on successful payment confirmation.
