import { calculatePrice } from "./pricing";
import { OrderStatus } from "./order.status";
import type { FuelType } from "./pricing";

export function createOrder(input: {
  customerId: string;
  fuelType: FuelType;
  quantityLitres: number;
  deliveryAddress: string;
  latitude: number;
  longitude: number;
}) {
  const price = calculatePrice(input.fuelType, input.quantityLitres);

  return {
    id: crypto.randomUUID(),
    ...input,
    price,
    currency: "ZAR",
    status: OrderStatus.CREATED,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };
}
