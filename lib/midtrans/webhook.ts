import { MidtransNotificationPayload } from "@/lib/types";
import { verifyMidtransSignature } from "./signature";

export function parseAndVerifyWebhookPayload(body: any): MidtransNotificationPayload {
  const {
    order_id,
    status_code,
    gross_amount,
    signature_key,
    transaction_status,
    transaction_id,
    payment_type,
    transaction_time,
  } = body;

  if (!order_id || !status_code || !gross_amount || !signature_key || !transaction_status || !transaction_id) {
    throw new Error("Missing required Midtrans notification fields");
  }

  const isValid = verifyMidtransSignature(order_id, status_code, gross_amount, signature_key);
  if (!isValid) {
    throw new Error("Invalid signature key");
  }

  return {
    order_id,
    status_code,
    gross_amount,
    signature_key,
    transaction_status,
    transaction_id,
    payment_type,
    transaction_time,
    ...body,
  };
}
