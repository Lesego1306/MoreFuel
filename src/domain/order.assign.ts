import type { FuelOrder } from "./order.types";
import { OrderStatus } from "./order.types";
import type { UserRole } from "../api";
import { canTransition } from "./order.guard";

export function assignDriver(
  order: FuelOrder,
  driverId: string,
  role: UserRole
): FuelOrder {
  if (role !== "ADMIN") throw new Error("Only admin can assign");
  if (!canTransition(order.status, OrderStatus.CONFIRMED))
    throw new Error(`Cannot assign from ${order.status}`);

  return {
    ...order,
    driverId,
    status: OrderStatus.CONFIRMED,
    updatedAt: new Date().toISOString(),
  };
}
