import crypto from "crypto";
import { getMidtransServerKey } from "./client";

export function verifyMidtransSignature(
  orderId: string,
  statusCode: string,
  grossAmount: string,
  signatureKey: string
): boolean {
  const serverKey = getMidtransServerKey();
  const hashData = `${orderId}${statusCode}${grossAmount}${serverKey}`;
  const generatedSignature = crypto.createHash("sha512").update(hashData).digest("hex");
  return generatedSignature === signatureKey;
}
