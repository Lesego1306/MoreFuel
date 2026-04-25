import { Link, useNavigate } from "react-router-dom";
import { clearSession } from "../services/auth.service";
import { useSession } from "../hooks/useSession";

export default function Dashboard() {
  const { role } = useSession();
  const navigate = useNavigate();

  const handleLogout = () => {
    clearSession();
    navigate("/login");
  };

  if (role === "ADMIN") {
    return (
      <div style={{ maxWidth: 900, margin: "0 auto", padding: 20 }}>
        <h1>Admin overview</h1>
        <p>
          <Link to="/admin">Go to admin dashboard</Link>
        </p>
        <button type="button" onClick={handleLogout}>
          Log out
        </button>
      </div>
    );
  }
  if (role === "DRIVER") {
    return (
      <div style={{ maxWidth: 900, margin: "0 auto", padding: 20 }}>
        <h1>Driver overview</h1>
        <p>
          <Link to="/driver">Go to driver dashboard</Link>
        </p>
        <button type="button" onClick={handleLogout}>
          Log out
        </button>
      </div>
    );
  }
  if (role === "USER") {
    return (
      <div style={{ maxWidth: 900, margin: "0 auto", padding: 20 }}>
        <h1>Customer overview</h1>
        <p>
          <Link to="/order">Place a fuel order</Link>
        </p>
        <button type="button" onClick={handleLogout}>
          Log out
        </button>
      </div>
    );
  }

  return (
    <div style={{ maxWidth: 900, margin: "0 auto", padding: 20 }}>
      <h1>Customer overview</h1>
      <p>
        <Link to="/order">Place a fuel order</Link>
      </p>
      <button type="button" onClick={handleLogout}>
        Log out
      </button>
    </div>
  );
}

   
