import { z } from "zod";

export const paymentFormSchema = z.object({
  order_id: z.string().uuid(),
  midtrans_transaction_id: z.string().nullable().optional(),
  transaction_status: z.union([
    z.literal("capture"),
    z.literal("settlement"),
    z.literal("pending"),
    z.literal("deny"),
    z.literal("cancel"),
    z.literal("expire"),
    z.literal("refund"),
  ]),
  payment_type: z.string().nullable().optional(),
  gross_amount: z.number().positive(),
  transaction_time: z.string().nullable().optional(),
  raw_response: z.record(z.string(), z.any()).nullable().optional(),
});
