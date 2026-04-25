import { api } from "../../api";
import type { FuelOrder } from "../../api/orders.api/orders.api";

export async function initiatePayment(order: FuelOrder) {
  if (order.status === "Cancelled" || order.status === "Completed") {
    throw new Error("Order cannot be paid for");
  }

  const amount =
    typeof order.amount === "number"
      ? order.amount
      : typeof order.liters === "number"
        ? order.liters
        : 0;

  if (amount <= 0) {
    throw new Error("Payment amount is missing");
  }

  return api.payments.createPaymentIntent(String(order.id), amount);
}
