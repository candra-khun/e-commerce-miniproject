import { z } from "zod";

export const midtransNotificationSchema = z.object({
  order_id: z.string(),
  status_code: z.string(),
  gross_amount: z.string(),
  signature_key: z.string(),
  transaction_status: z.string(),
  transaction_id: z.string(),
  payment_type: z.string().optional().nullable(),
  transaction_time: z.string().optional().nullable(),
});
