import { FuelType, OrderStatus } from "./order.types";
import type { FuelOrder } from "./order.types";

export interface CreateOrderInput {
  customerId: string;
  fuelType: FuelType;
  quantityLitres: number;
  deliveryAddress: string;
  latitude: number;
  longitude: number;
}

function validate(input: CreateOrderInput): void {
  if (input.quantityLitres <= 0) throw new Error("Quantity must be > 0");
  if (input.quantityLitres > 500) throw new Error("Exceeds delivery limit");
  if (!input.deliveryAddress.trim()) throw new Error("Address required");
  if (
    input.latitude < -90 || input.latitude > 90 ||
    input.longitude < -180 || input.longitude > 180
  ) throw new Error("Invalid coordinates");
}

function calculatePrice(fuelType: FuelType, qty: number): number {
  const PRICE: Record<FuelType, number> = {
    PETROL_93: 23.5,
    PETROL_95: 24.2,
    DIESEL: 22.8,
  };
  return PRICE[fuelType] * qty;
}

export function createOrder(input: CreateOrderInput): FuelOrder {
  validate(input);
  const now = new Date().toISOString();

  return {
    id: crypto.randomUUID(),
    customerId: input.customerId,
    fuelType: input.fuelType,
    quantityLitres: input.quantityLitres,
    deliveryAddress: input.deliveryAddress,
    latitude: input.latitude,
    longitude: input.longitude,
    status: OrderStatus.CREATED,
    price: calculatePrice(input.fuelType, input.quantityLitres),
    currency: "ZAR",
    createdAt: now,
    updatedAt: now,
  };
}
