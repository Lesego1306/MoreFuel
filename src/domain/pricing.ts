export type FuelType = "PETROL_95" | "PETROL_93" | "DIESEL";

const BASE_PRICES: Record<FuelType, number> = {
  PETROL_95: 24.20,
  PETROL_93: 23.50,
  DIESEL: 22.80,
};

const DELIVERY_FEE = 120;

export function calculatePrice(
  fuelType: FuelType,
  quantityLitres: number
): number {
  if (quantityLitres <= 0) {
    throw new Error("Quantity must be greater than zero");
  }

  const fuelCost = BASE_PRICES[fuelType] * quantityLitres;
  return Math.round(fuelCost + DELIVERY_FEE);
}
