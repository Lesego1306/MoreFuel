import React from "react";
import { Link, useNavigate } from "react-router-dom";
import { clearSession } from "../services/auth.service";

export default function Unauthorized() {
  const navigate = useNavigate();

  const handleLogout = () => {
    clearSession();
    navigate("/login");
  };

  return (
    <div style={{ maxWidth: 480, margin: "60px auto", padding: 20 }}>
      <h1>Unauthorized</h1>
      <p>You do not have access to this page.</p>
      <div style={{ display: "flex", gap: 12 }}>
        <Link to="/dashboard">Back to dashboard</Link>
        <button type="button" onClick={handleLogout}>
          Log out
        </button>
      </div>
    </div>
  );
}
