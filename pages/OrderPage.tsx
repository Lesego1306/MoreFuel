import { useState } from "react";
import { FuelType, createOrder } from "../domain";
import type { FuelOrder } from "../domain";

export default function OrderPage() {
  const [order, setOrder] = useState<FuelOrder | null>(null);
  const [error, setError] = useState<string | null>(null);

  const submit = () => {
    try {
      const newOrder = createOrder({
        customerId: "user-123", // from auth later
        fuelType: FuelType.PETROL_95,
        quantityLitres: 50,
        deliveryAddress: "12 Main Road, Sandton",
        latitude: -26.1076,
        longitude: 28.0567,
      });

      setOrder(newOrder);
      setError(null);
    } catch (e) {
      setError((e as Error).message);
    }
  };

  return (
    <div>
      <h2>Order Fuel</h2>

      <button onClick={submit}>Place Order</button>

      {error && <p style={{ color: "red" }}>{error}</p>}
      {order && <pre>{JSON.stringify(order, null, 2)}</pre>}
    </div>
  );
}
