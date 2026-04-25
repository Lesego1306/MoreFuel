import { api } from "../api";
import type { UserRole } from "../api";
import type { FuelOrder } from "../api/orders.api/orders.api";
import { saveOrders, loadOrders } from "./services/orders.cache";

export async function getOrders(): Promise<FuelOrder[]> {
  const cached = loadOrders();

  if (cached) {
    // Return fast, refresh in background
    refreshOrders();
    return cached;
  }

  return refreshOrders();
}

async function refreshOrders(): Promise<FuelOrder[]> {
  const orders = await api.orders.fetchOrders();
  saveOrders(orders);
  return orders;
}
let assigning = false;

export async function assignDriverService(
  order: FuelOrder,
  driverId: string,
  _role: UserRole
): Promise<FuelOrder> {
  if (assigning) throw new Error("Action already in progress");

  assigning = true;
  try {
    return await api.orders.assignDriver(order.id, driverId);
  } finally {
    assigning = false;
  }
}
