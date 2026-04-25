export enum FuelType {
  PETROL_93 = "PETROL_93",
  PETROL_95 = "PETROL_95",
  DIESEL = "DIESEL",
}

export enum OrderStatus {
  CREATED = "CREATED",
  CONFIRMED = "CONFIRMED",
  DISPATCHED = "DISPATCHED",
  DELIVERED = "DELIVERED",
  COMPLETED = "COMPLETED",
  CANCELLED = "CANCELLED",
}

export interface FuelOrder {
  id: string;

  customerId: string;
  driverId?: string;

  fuelType: FuelType;
  quantityLitres: number;

  deliveryAddress: string;
  latitude: number;
  longitude: number;

  status: OrderStatus;

  price: number;
  currency: "ZAR";

  createdAt: string;
  updatedAt: string;
}
export type Coordinates = {
  latitude: number;
  longitude: number;
};

export type TrackedDriver = {
  id: string;
  location: Coordinates;
  lastUpdated: string;
};
