import { SupabaseClient } from "@supabase/supabase-js";
import { PaymentRepository } from "@/lib/repositories/payment.repository";
import { OrderRepository } from "@/lib/repositories/order.repository";
import { InventoryService } from "./inventory.service";
import { parseAndVerifyWebhookPayload } from "@/lib/midtrans/webhook";
import { mapTransactionStatusToOrderStatus, isValidTransactionStatus } from "@/lib/midtrans/mapper";
import { getMidtransTransactionStatus } from "@/lib/midtrans/client";

export class PaymentService {
  private paymentRepo: PaymentRepository;
  private orderRepo: OrderRepository;
  private inventoryService: InventoryService;

  constructor(private supabase: SupabaseClient) {
    this.paymentRepo = new PaymentRepository(supabase);
    this.orderRepo = new OrderRepository(supabase);
    this.inventoryService = new InventoryService(supabase);
  }

  async processWebhookNotification(body: any) {
    // 1. Verify and parse webhook signature
    const payload = parseAndVerifyWebhookPayload(body);
    const { order_id, transaction_status, transaction_id, payment_type, gross_amount, transaction_time } = payload;

    // 2. Find internal order
    const order = await this.orderRepo.getByMidtransOrderId(order_id);
    if (!order) {
      throw new Error(`Order not found for midtrans_order_id: ${order_id}`);
    }

    const newOrderStatus = mapTransactionStatusToOrderStatus(transaction_status);
    const safeTxStatus = isValidTransactionStatus(transaction_status) ? transaction_status : "pending";

    // 3. Upsert payment record
    const existingPayment = await this.paymentRepo.getByMidtransTransactionId(transaction_id);
    const paymentData = {
      order_id: order.id,
      midtrans_transaction_id: transaction_id,
      transaction_status: safeTxStatus,
      payment_type: payment_type || null,
      gross_amount: parseFloat(gross_amount),
      transaction_time: transaction_time || new Date().toISOString(),
      raw_response: body,
    };

    if (existingPayment) {
      await this.paymentRepo.update(existingPayment.id, paymentData);
    } else {
      await this.paymentRepo.create(paymentData);
    }

    // 4. Update order status
    const previousStatus = order.order_status;
    await this.orderRepo.updateStatus(order.id, newOrderStatus);

    // 5. Decrement stock on transition to paid status (only if previously unpaid)
    const isPaid = transaction_status === "settlement" || transaction_status === "capture";
    const wasNotPaid = previousStatus === "pending" || previousStatus === "awaiting_payment";

    if (isPaid && wasNotPaid) {
      await this.decrementOrderItemsStock(order.id);
    }

    return { success: true, status: newOrderStatus };
  }

  async syncOrderPaymentStatus(orderId: string) {
    // 1. Get order details
    const order = await this.orderRepo.getById(orderId);
    if (!order) {
      return { success: false, error: "Order not found" };
    }
    if (!order.midtrans_order_id) {
      return { success: false, error: "No Midtrans ID" };
    }

    // 2. Query Midtrans API
    let midtransData;
    try {
      midtransData = await getMidtransTransactionStatus(order.midtrans_order_id);
    } catch (err: any) {
      // If Midtrans returns 404/not found, transaction might be pending or not exist yet
      return { success: true, status: order.order_status };
    }

    const { transaction_status, transaction_id, payment_type, gross_amount, transaction_time } = midtransData;
    if (!transaction_status) {
      return { success: true, status: order.order_status };
    }

    const newOrderStatus = mapTransactionStatusToOrderStatus(transaction_status);
    const safeTxStatus = isValidTransactionStatus(transaction_status) ? transaction_status : "pending";

    // 3. Upsert payment record
    const existingPayment = await this.paymentRepo.getByMidtransTransactionId(transaction_id);
    const paymentData = {
      order_id: order.id,
      midtrans_transaction_id: transaction_id,
      transaction_status: safeTxStatus,
      payment_type: payment_type || null,
      gross_amount: parseFloat(gross_amount),
      transaction_time: transaction_time || new Date().toISOString(),
      raw_response: midtransData,
    };

    if (existingPayment) {
      await this.paymentRepo.update(existingPayment.id, paymentData);
    } else {
      await this.paymentRepo.create(paymentData);
    }

    // 4. Update order status
    const previousStatus = order.order_status;
    await this.orderRepo.updateStatus(order.id, newOrderStatus);

    // 5. Decrement stock on transition to paid status
    const isPaid = transaction_status === "settlement" || transaction_status === "capture";
    const wasNotPaid = previousStatus === "pending" || previousStatus === "awaiting_payment";

    if (isPaid && wasNotPaid) {
      await this.decrementOrderItemsStock(order.id);
    }

    return { success: true, status: newOrderStatus };
  }

  private async decrementOrderItemsStock(orderId: string) {
    const { data: orderItems } = await this.supabase
      .from("order_item")
      .select("product_id, quantity")
      .eq("order_id", orderId);

    if (orderItems && orderItems.length > 0) {
      for (const item of orderItems) {
        try {
          await this.inventoryService.decrementStock(item.product_id, item.quantity);
        } catch (err: any) {
          console.error(err.message);
        }
      }
    }
  }
}
