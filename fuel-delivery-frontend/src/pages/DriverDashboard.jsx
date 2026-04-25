import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { api } from "../api";
import { clearSession } from "../services/auth.service";

const STATUS_OPTIONS = ["Assigned", "In Transit", "Completed", "Cancelled"];
const STATUS_TRANSITIONS = {
  Assigned: ["Assigned", "In Transit", "Cancelled"],
  "In Transit": ["In Transit", "Completed", "Cancelled"],
  Completed: ["Completed"],
  Cancelled: ["Cancelled"],
};
const STATUS_STYLES = {
  Assigned: { background: "#e6f0ff", color: "#0b3d91" },
  "In Transit": { background: "#e6f7f4", color: "#0f6b5b" },
  Completed: { background: "#e6f5e9", color: "#1d6b2a" },
  Cancelled: { background: "#fdeaea", color: "#8a1c1c" },
};

const badgeStyle = (status) => ({
  display: "inline-block",
  padding: "2px 8px",
  borderRadius: 999,
  fontSize: 12,
  fontWeight: 600,
  ...((STATUS_STYLES[status] || { background: "#f2f2f2", color: "#444" })),
});

export default function DriverDashboard() {
  const [driverId, setDriverId] = useState(
    () => localStorage.getItem("driverId") || ""
  );
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(null);
  const [lastRefreshed, setLastRefreshed] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const [paidFilter, setPaidFilter] = useState("");
  const navigate = useNavigate();

  const load = async () => {
    setLoading(true);
    setErrorMessage("");
    try {
      const res = await api.orders.fetchOrders();
      const items = Array.isArray(res) ? res : res?.data ?? [];
      setOrders(items);
      setLastRefreshed(new Date().toLocaleTimeString());
    } catch (err) {
      console.error(err);
      toast.error("Failed to load orders");
      setErrorMessage("Failed to load orders. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const handleLogout = () => {
    clearSession();
    navigate("/login");
  };

  const handleSaveDriverId = () => {
    localStorage.setItem("driverId", driverId);
    toast.success("Driver ID saved");
  };

  const changeStatus = async (orderId, status) => {
    setSaving(orderId);
    try {
      const updated = await api.orders.updateOrder(orderId, { status });
      toast.success("Status updated");
      setOrders((prev) =>
        prev.map((o) => (String(o.id) === String(orderId) ? updated : o))
      );
    } catch (err) {
      console.error(err);
      toast.error("Failed to update status");
    } finally {
      setSaving(null);
    }
  };

  const filtered = driverId
    ? orders.filter((o) => {
      if (String(o.driverId) !== String(driverId)) return false;
      if (paidFilter === "paid" && !o.paid) return false;
      if (paidFilter === "unpaid" && o.paid) return false;
      return true;
    })
    : [];

  return (
    <div style={{ maxWidth: 900, margin: "0 auto", padding: 20 }}>
      <div style={{ display: "flex", justifyContent: "space-between" }}>
        <h1>Driver Dashboard</h1>
        <div style={{ display: "flex", gap: 12, alignItems: "center" }}>
          <Link to="/dashboard">Back to user dashboard</Link>
          <button type="button" onClick={handleLogout}>
            Log out
          </button>
        </div>
      </div>

      <div style={{ marginBottom: 16 }}>
        <label style={{ display: "block", marginBottom: 6 }}>
          Driver ID
        </label>
        <div style={{ display: "flex", gap: 8 }}>
          <input
            value={driverId}
            onChange={(e) => setDriverId(e.target.value)}
            placeholder="Enter your driver ID"
          />
          <button type="button" onClick={handleSaveDriverId}>
            Save
          </button>
          <button type="button" onClick={load}>
            Refresh
          </button>
        </div>
      </div>
      {driverId ? (
        <div style={{ marginBottom: 16 }}>
          <label style={{ display: "block", marginBottom: 6 }}>
            Payment
          </label>
          <select
            value={paidFilter}
            onChange={(e) => setPaidFilter(e.target.value)}
          >
            <option value="">All</option>
            <option value="paid">Paid</option>
            <option value="unpaid">Unpaid</option>
          </select>
        </div>
      ) : null}

      {!driverId ? (
        <div>
          <p>Enter your driver ID to see assigned orders.</p>
          <p>Use the field above, then hit Save.</p>
        </div>
      ) : loading ? (
        <p>Loading orders...</p>
      ) : errorMessage ? (
        <p style={{ color: "#8a1c1c" }}>{errorMessage}</p>
      ) : filtered.length === 0 ? (
        <div>
          <p>No assigned orders.</p>
          <p>If you just got assigned, hit Refresh to pull new deliveries.</p>
        </div>
      ) : (
        <div>
          {lastRefreshed ? (
            <p style={{ marginBottom: 10 }}>Last refreshed: {lastRefreshed}</p>
          ) : null}
          {filtered.map((order) => (
            <div
              key={order.id}
              style={{
                border: "1px solid #ddd",
                padding: 12,
                marginBottom: 10,
                borderRadius: 6,
              }}
            >
              <div style={{ display: "flex", justifyContent: "space-between" }}>
                <div>
                  <div>
                    <strong>Order #{order.id}</strong>
                  </div>
                  <div>Address: {order.address}</div>
                  <div>Amount: {order.amount ?? order.liters ?? ""}</div>
                  <div>
                    Current status:{" "}
                    <span style={badgeStyle(order.status)}>{order.status}</span>
                    {order.paid ? (
                      <span style={{ ...badgeStyle("Completed"), marginLeft: 8 }}>
                        Paid
                      </span>
                    ) : null}
                  </div>
                </div>
                <div
                  style={{
                    minWidth: 220,
                    display: "flex",
                    flexDirection: "column",
                    gap: 8,
                  }}
                >
                  <select
                    defaultValue={order.status}
                    onChange={(e) => {
                      const next = e.target.value;
                      if (next === "Cancelled" && !window.confirm("Cancel this order?")) {
                        e.target.value = order.status;
                        return;
                      }
                      changeStatus(order.id, next);
                    }}
                    disabled={saving === order.id}
                  >
                    {(STATUS_TRANSITIONS[order.status] || STATUS_OPTIONS).map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                  <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                    {["In Transit", "Completed", "Cancelled"].map((next) => {
                      const allowed = (STATUS_TRANSITIONS[order.status] || []).includes(next);
                      return (
                        <button
                          key={next}
                          type="button"
                          onClick={() => {
                            if (next === "Cancelled" && !window.confirm("Cancel this order?")) {
                              return;
                            }
                            changeStatus(order.id, next);
                          }}
                          disabled={!allowed || saving === order.id}
                        >
                          {next}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
