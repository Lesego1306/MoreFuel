import { http } from "./client";

export async function createPaymentIntent(
  orderId: string,
  amount: number
): Promise<{ clientSecret: string }> {
  const res = await http.post("/payments/intent", {
    orderId,
    amount,
  });

  return res.data;
}
