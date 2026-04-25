import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { api } from "../api";
import OrderTracking from "../api/orderTracking";
import { clearSession } from "../services/auth.service";

const STATUS_STYLES = {
  Pending: { background: "#fff4d6", color: "#8a5a00" },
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

const STATUS_OPTIONS = ["Pending", "Assigned", "In Transit", "Completed", "Cancelled"];

const timelineItemStyle = (active) => ({
  display: "inline-flex",
  alignItems: "center",
  gap: 6,
  padding: "2px 8px",
  borderRadius: 12,
  background: active ? "#111" : "#f2f2f2",
  color: active ? "#fff" : "#444",
  fontSize: 12,
  fontWeight: 600,
});

export default function OrderPage() {
  const [liters, setLiters] = useState("");
  const [address, setAddress] = useState("");
  const [loading, setLoading] = useState(false);
  const [orders, setOrders] = useState([]);
  const [fetching, setFetching] = useState(true);
  const [trackingId, setTrackingId] = useState(null);
  const [statusFilter, setStatusFilter] = useState("");
  const [paidFilter, setPaidFilter] = useState("");
  const [lastRefreshed, setLastRefreshed] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const [payingOrderId, setPayingOrderId] = useState(null);
  const navigate = useNavigate();

  const handleLogout = () => {
    clearSession();
    navigate("/login");
  };

  const handlePay = async (order) => {
    const amount =
      typeof order.amount === "number"
        ? order.amount
        : typeof order.liters === "number"
          ? order.liters
          : Number(order.amount ?? order.liters ?? 0);

    if (!amount || Number.isNaN(amount)) {
      toast.error("Payment amount is missing");
      return;
    }

    setPayingOrderId(order.id);
    try {
      await api.payments.createPaymentIntent(String(order.id), amount);
      toast.success("Payment initiated");
      setOrders((prev) =>
        prev.map((o) => (String(o.id) === String(order.id) ? { ...o, paid: true } : o))
      );
    } catch (err) {
      console.error(err);
      toast.error("Failed to start payment");
    } finally {
      setPayingOrderId(null);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await api.orders.createOrder({ liters, address });
      toast.success("Order placed (mock)!");
      navigate("/dashboard");
    } catch (err) {
      console.error(err);
      toast.error("Failed to place order");
    } finally {
      setLoading(false);
    }
  };

  const load = async () => {
    setFetching(true);
    setErrorMessage("");
    try {
      const res = await api.orders.fetchOrders();
      const items = res?.data ?? res;
      setOrders(Array.isArray(items) ? items : []);
      setLastRefreshed(new Date().toLocaleTimeString());
    } catch (err) {
      console.error("Failed to fetch orders", err);
      toast.error("Failed to load orders");
      setErrorMessage("Failed to load orders. Please try again.");
    } finally {
      setFetching(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const filteredOrders = orders.filter((o) => {
    if (statusFilter && o.status !== statusFilter) return false;
    if (paidFilter === "paid" && !o.paid) return false;
    if (paidFilter === "unpaid" && o.paid) return false;
    return true;
  });

  return (
    <div style={{ maxWidth: 480, margin: "30px auto", padding: 20 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <h1>Place Order</h1>
        <div style={{ display: "flex", gap: 8 }}>
          <button type="button" onClick={load} disabled={fetching}>
            {fetching ? "Refreshing..." : "Refresh"}
          </button>
          <button type="button" onClick={handleLogout}>
            Log out
          </button>
        </div>
      </div>
      <div style={{ marginTop: 12, marginBottom: 12 }}>
        <label style={{ display: "block", marginBottom: 6 }}>Filter by status</label>
        <div style={{ display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap" }}>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <option value="">All statuses</option>
            {STATUS_OPTIONS.map((status) => (
              <option key={status} value={status}>
                {status}
              </option>
            ))}
          </select>
          <select
            value={paidFilter}
            onChange={(e) => setPaidFilter(e.target.value)}
          >
            <option value="">All payments</option>
            <option value="paid">Paid</option>
            <option value="unpaid">Unpaid</option>
          </select>
          <button
            type="button"
            onClick={() => setStatusFilter("")}
            disabled={!statusFilter}
          >
            Clear
          </button>
        </div>
      </div>
      <section style={{ marginBottom: 18 }}>
        <h3>Recent Orders</h3>
        {fetching ? (
          <p>Loading orders...</p>
        ) : errorMessage ? (
          <p style={{ color: "#8a1c1c" }}>{errorMessage}</p>
        ) : filteredOrders.length === 0 ? (
          <div>
            <p>No orders yet.</p>
            <p>Place your first order using the form below.</p>
          </div>
        ) : (
          <ul style={{ paddingLeft: 16 }}>
            {lastRefreshed ? (
              <li style={{ marginBottom: 10 }}>Last refreshed: {lastRefreshed}</li>
            ) : null}
            {filteredOrders.map((o) => (
              <li key={o.id} style={{ marginBottom: 10 }}>
                <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
                  <span>#{o.id}</span>
                  <span style={badgeStyle(o.status)}>{o.status}</span>
                  {o.paid ? (
                    <span style={{ ...badgeStyle("Completed") }}>Paid</span>
                  ) : null}
                  <span>{o.amount ?? o.liters ?? ""}</span>
                  <span>{o.address}</span>
                  {o.driverId ? <span>Driver: {o.driverId}</span> : null}
                  {o.status !== "Completed" &&
                  o.status !== "Cancelled" &&
                  !o.paid ? (
                    <button
                      type="button"
                      onClick={() => handlePay(o)}
                      disabled={payingOrderId === o.id}
                    >
                      {payingOrderId === o.id ? "Paying..." : "Pay"}
                    </button>
                  ) : null}
                </div>
                <div style={{ marginTop: 6, display: "flex", gap: 8, flexWrap: "wrap" }}>
                  {STATUS_OPTIONS.map((status) => {
                    const active = status === o.status;
                    return (
                      <span key={status} style={timelineItemStyle(active)}>
                        {status}
                      </span>
                    );
                  })}
                </div>
                {o.driverId ? (
                  <div style={{ marginTop: 6 }}>
                    <button
                      type="button"
                      onClick={() =>
                        setTrackingId((prev) => (prev === o.id ? null : o.id))
                      }
                      style={{ marginRight: 8 }}
                    >
                      {trackingId === o.id ? "Hide tracking" : "Track driver"}
                    </button>
                    {trackingId === o.id ? (
                      <div style={{ marginTop: 8 }}>
                        <OrderTracking driverId={String(o.driverId)} />
                      </div>
                    ) : null}
                  </div>
                ) : null}
              </li>
            ))}
          </ul>
        )}
      </section>
      <form onSubmit={handleSubmit}>
        <label>Liters</label>
        <input
          type="number"
          value={liters}
          onChange={(e) => setLiters(e.target.value)}
          required
          min="1"
          style={{ width: "100%", padding: 8, marginBottom: 12 }}
        />
        <label>Address</label>
        <input
          type="text"
          value={address}
          onChange={(e) => setAddress(e.target.value)}
          required
          style={{ width: "100%", padding: 8, marginBottom: 12 }}
        />
        <button
          type="submit"
          disabled={loading}
          style={{ width: "100%", padding: 10 }}
        >
          {loading ? "Placing..." : "Place Order"}
        </button>
      </form>
    </div>
  );
}
