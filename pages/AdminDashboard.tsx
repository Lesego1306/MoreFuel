import { assignDriver } from "../domain";
import type { FuelOrder } from "../domain";

export default function AdminDashboard({ order }: { order: FuelOrder }) {
  const assign = () => {
    try {
      const updated = import { assignDriverService } from "../services/orders.services";
import { getSession } from "../services/auth.services";
const handleAssignDriver = async () => {
  try {
    const session = await getSession();
    if (!session.role) throw new Error("Not authenticated");

    const updated = await assignDriverService(
      order,
      "driver-9",
      session.role
    );

    setOrder(updated);
  } catch (e) {
    setError((e as Error).message);
  }
};

      console.log(updated);
    } catch (e) {
      alert((e as Error).message);
    }
  };

  return (
    <div>
      <h2>Admin</h2>
      <button onClick={assign}>Assign Driver</button>
    </div>
  );
} 
useEffect(() => {
  getOrders().then((orders) => setOrder(orders[0]));
}, []);
