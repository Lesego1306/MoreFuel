import { http } from "../client";

export type FuelOrder = {
  id: number | string;
  status: string;
  amount?: number;
  liters?: number;
  address?: string;
  driverId?: number | string | null;
  paid?: boolean;
};

export type CreateOrderPayload = {
  liters: number | string;
  address: string;
};

export async function fetchOrders(): Promise<FuelOrder[]> {
  const res = await http.get("/orders");
  return res.data;
}

export async function createOrder(payload: CreateOrderPayload): Promise<FuelOrder> {
  const res = await http.post("/orders", payload);
  return res.data;
}

export async function updateOrder(
  orderId: string | number,
  patch: Partial<FuelOrder>
): Promise<FuelOrder> {
  const res = await http.patch(`/orders/${orderId}`, patch);
  return res.data;
}

export async function assignDriver(
  orderId: string | number,
  driverId: string | number | null
): Promise<FuelOrder> {
  const res = await http.post(`/orders/${orderId}/assign`, { driverId });
  return res.data;
}
