import type { FuelOrder } from "../../api/orders.api/orders.api";

const CACHE_KEY = "fuel-delivery-orders";

export function saveOrders(orders: FuelOrder[]): void {
  if (typeof localStorage === "undefined") return;
  try {
    localStorage.setItem(CACHE_KEY, JSON.stringify(orders));
  } catch {
    // ignore storage errors
  }
}

export function loadOrders(): FuelOrder[] | null {
  if (typeof localStorage === "undefined") return null;
  try {
    const raw = localStorage.getItem(CACHE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : null;
  } catch {
    return null;
  }
}
