import AdminPanel from "../components/AdminPanel";
import DriverDashboard from "../components/DriverDashboard";
import CustomerView from "../components/CustomerView";
import { useSession } from "../hooks/useSession";

export default function Dashboard() {
  const { role } = useSession();

  if (!role) {
    return <div>Loading dashboard…</div>;
  }

  switch (role) {
    case "ADMIN":
      return <AdminPanel />;
    case "DRIVER":
      return <DriverDashboard />;
    case "USER":
      return <CustomerView />;
    default:
      return <div>Unauthorized</div>;
  }
}
