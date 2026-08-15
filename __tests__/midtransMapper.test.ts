import { test } from "node:test";
import assert from "node:assert";
import { mapTransactionStatusToOrderStatus, isValidTransactionStatus } from "../lib/utils/midtransMapper";

test("mapTransactionStatusToOrderStatus should map Midtrans statuses correctly", (t) => {
  // Paid statuses
  assert.strictEqual(mapTransactionStatusToOrderStatus("settlement"), "paid");
  assert.strictEqual(mapTransactionStatusToOrderStatus("capture"), "paid");

  // Pending status
  assert.strictEqual(mapTransactionStatusToOrderStatus("pending"), "awaiting_payment");

  // Cancelled/Failed statuses
  assert.strictEqual(mapTransactionStatusToOrderStatus("deny"), "cancelled");
  assert.strictEqual(mapTransactionStatusToOrderStatus("cancel"), "cancelled");

  // Expired status
  assert.strictEqual(mapTransactionStatusToOrderStatus("expire"), "expired");

  // Unknown status should default to pending
  assert.strictEqual(mapTransactionStatusToOrderStatus("unknown_status"), "pending");
});

test("isValidTransactionStatus should validate correctly", (t) => {
  assert.strictEqual(isValidTransactionStatus("settlement"), true);
  assert.strictEqual(isValidTransactionStatus("pending"), true);
  assert.strictEqual(isValidTransactionStatus("expire"), true);
  
  assert.strictEqual(isValidTransactionStatus("paid"), false);
  assert.strictEqual(isValidTransactionStatus("unknown"), false);
});
