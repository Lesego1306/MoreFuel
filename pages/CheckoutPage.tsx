import { useState } from "react";
import type { FuelOrder } from "../src/domain";
import { initiatePayment } from "../fuel-delivery-frontend/src/services/services/payments.services";

export default function CheckoutPage({ order }: { order: FuelOrder }) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const pay = async () => {
    try {
      setLoading(true);
      const { clientSecret } = await initiatePayment(order);
      console.log("Payment intent:", clientSecret);
      // Stripe UI comes later
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <h2>Checkout</h2>
      <p>Total: R{order.price}</p>

      {error && <p style={{ color: "red" }}>{error}</p>}

      <button onClick={pay} disabled={loading}>
        Pay Now
      </button>
    </div>
  );
}
