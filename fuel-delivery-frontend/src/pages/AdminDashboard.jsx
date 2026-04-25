import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { api } from '../api';
import { toast } from 'react-toastify';
import { clearSession } from '../services/auth.service';

const STATUS_OPTIONS = ['Pending', 'Assigned', 'In Transit', 'Completed', 'Cancelled'];
const STATUS_TRANSITIONS = {
  Pending: ['Pending', 'Assigned', 'Cancelled'],
  Assigned: ['Assigned', 'In Transit', 'Cancelled'],
  'In Transit': ['In Transit', 'Completed', 'Cancelled'],
  Completed: ['Completed'],
  Cancelled: ['Cancelled'],
};
const STATUS_STYLES = {
  Pending: { background: '#fff4d6', color: '#8a5a00' },
  Assigned: { background: '#e6f0ff', color: '#0b3d91' },
  'In Transit': { background: '#e6f7f4', color: '#0f6b5b' },
  Completed: { background: '#e6f5e9', color: '#1d6b2a' },
  Cancelled: { background: '#fdeaea', color: '#8a1c1c' },
};

const badgeStyle = (status) => ({
  display: 'inline-block',
  padding: '2px 8px',
  borderRadius: 999,
  fontSize: 12,
  fontWeight: 600,
  ...((STATUS_STYLES[status] || { background: '#f2f2f2', color: '#444' })),
});

const timelineItemStyle = (active) => ({
  display: 'inline-flex',
  alignItems: 'center',
  gap: 6,
  padding: '2px 8px',
  borderRadius: 12,
  background: active ? '#111' : '#f2f2f2',
  color: active ? '#fff' : '#444',
  fontSize: 12,
  fontWeight: 600,
});

export default function AdminDashboard() {
  const [orders, setOrders] = useState([]);
  const [drivers, setDrivers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(null);
  const [statusFilter, setStatusFilter] = useState('');
  const [driverFilter, setDriverFilter] = useState('');
  const [orderIdFilter, setOrderIdFilter] = useState('');
  const [paidFilter, setPaidFilter] = useState('');
  const [lastRefreshed, setLastRefreshed] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  const navigate = useNavigate();

  const handleLogout = () => {
    clearSession();
    navigate('/login');
  };

  const load = async () => {
    setLoading(true);
    setErrorMessage('');
    try {
      const res = await api.orders.fetchOrders();
      const items = Array.isArray(res) ? res : res?.data ?? [];
      setOrders(items);
      setLastRefreshed(new Date().toLocaleTimeString());
    } catch (err) {
      console.error(err);
      toast.error('Failed to load orders');
      setErrorMessage('Failed to load orders. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const loadDrivers = async () => {
    try {
      const res = await api.drivers.fetchDrivers();
      const items = Array.isArray(res) ? res : res?.data ?? [];
      setDrivers(items);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    load();
    loadDrivers();
  }, []);

  const changeStatus = async (orderId, status) => {
    setSaving(orderId);
    try {
      const updated = await api.orders.updateOrder(orderId, { status });
      toast.success('Status updated');
      setOrders((prev) => prev.map((o) => (String(o.id) === String(orderId) ? updated : o)));
    } catch (err) {
      console.error(err);
      toast.error('Failed to update status');
    } finally {
      setSaving(null);
    }
  };

  const assignDriver = async (orderId, driverId) => {
    setSaving(orderId);
    try {
      const updated = await api.orders.assignDriver(orderId, driverId);
      toast.success('Driver assigned');
      setOrders((prev) => prev.map((o) => (String(o.id) === String(orderId) ? updated : o)));
    } catch (err) {
      console.error(err);
      toast.error('Failed to assign driver');
    } finally {
      setSaving(null);
    }
  };

  const filteredOrders = orders.filter((order) => {
    if (orderIdFilter && !String(order.id).includes(String(orderIdFilter))) return false;
    if (statusFilter && order.status !== statusFilter) return false;
    if (driverFilter && String(order.driverId || '') !== String(driverFilter)) return false;
    if (paidFilter === 'paid' && !order.paid) return false;
    if (paidFilter === 'unpaid' && order.paid) return false;
    return true;
  });

  return (
    <div style={{ maxWidth: 1000, margin: '0 auto', padding: 20 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <h1>Admin Dashboard</h1>
        <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
          <Link to="/dashboard">Back to user dashboard</Link>
          <Link to="/admin/drivers" style={{ padding: '6px 10px', background: '#eee', borderRadius: 4 }}>Driver Management</Link>
          <button type="button" onClick={handleLogout}>Log out</button>
        </div>
      </div>

      <div style={{ marginTop: 16, marginBottom: 16, display: 'flex', gap: 12, flexWrap: 'wrap' }}>
        <div>
          <label style={{ display: 'block', marginBottom: 6 }}>Status</label>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <option value="">All statuses</option>
            {STATUS_OPTIONS.map((s) => (
              <option key={s} value={s}>{s}</option>
            ))}
          </select>
        </div>
        <div>
          <label style={{ display: 'block', marginBottom: 6 }}>Driver ID</label>
          <input
            placeholder="Filter by driver ID"
            value={driverFilter}
            onChange={(e) => setDriverFilter(e.target.value)}
          />
        </div>
        <div>
          <label style={{ display: 'block', marginBottom: 6 }}>Order ID</label>
          <input
            placeholder="Search by order ID"
            value={orderIdFilter}
            onChange={(e) => setOrderIdFilter(e.target.value)}
          />
        </div>
        <div>
          <label style={{ display: 'block', marginBottom: 6 }}>Payment</label>
          <select
            value={paidFilter}
            onChange={(e) => setPaidFilter(e.target.value)}
          >
            <option value="">All</option>
            <option value="paid">Paid</option>
            <option value="unpaid">Unpaid</option>
          </select>
        </div>
        <div style={{ alignSelf: 'flex-end', display: 'flex', gap: 8 }}>
          <button type="button" onClick={load} disabled={loading}>
            {loading ? 'Refreshing...' : 'Refresh'}
          </button>
          <button
            type="button"
            onClick={() => setStatusFilter('Assigned')}
          >
            Assigned only
          </button>
        </div>
        <div style={{ alignSelf: 'flex-end' }}>
          {lastRefreshed ? (
            <div style={{ fontSize: 12, color: '#666' }}>
              Last refreshed: {lastRefreshed}
            </div>
          ) : null}
        </div>
        <div style={{ alignSelf: 'flex-end' }}>
          <button
            type="button"
            onClick={() => {
              setStatusFilter('');
              setDriverFilter('');
              setOrderIdFilter('');
              setPaidFilter('');
            }}
          >
            Reset filters
          </button>
        </div>
      </div>

      {loading ? (
        <p>Loading orders...</p>
      ) : errorMessage ? (
        <p style={{ color: '#8a1c1c' }}>{errorMessage}</p>
      ) : filteredOrders.length === 0 ? (
        <p>No orders available.</p>
      ) : (
        <div>
          {lastRefreshed ? (
            <p style={{ marginBottom: 10 }}>Last refreshed: {lastRefreshed}</p>
          ) : null}
          {filteredOrders.map((order) => (
            <div key={order.id} style={{ border: '1px solid #ddd', padding: 12, marginBottom: 10, borderRadius: 6 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <div>
                  <div><strong>Order #{order.id}</strong></div>
                  <div>Address: {order.address}</div>
                  <div>Amount: {order.amount ?? order.liters ?? ''}</div>
                  <div>
                    Current status: <span style={badgeStyle(order.status)}>{order.status}</span>
                    {order.paid ? (
                      <span style={{ ...badgeStyle('Completed'), marginLeft: 8 }}>Paid</span>
                    ) : null}
                  </div>
                  <div style={{ marginTop: 8, display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                    {STATUS_OPTIONS.map((status) => {
                      const active = status === order.status;
                      return (
                        <span key={status} style={timelineItemStyle(active)}>
                          {status}
                        </span>
                      );
                    })}
                  </div>
                  <div>
                    Driver:{" "}
                    {order.driverId ? (
                      <span style={{ fontWeight: 600, color: '#0b3d91' }}>
                        {order.driverId}
                      </span>
                    ) : (
                      '-'
                    )}
                  </div>
                </div>
                <div style={{ minWidth: 220, display: 'flex', flexDirection: 'column', gap: 8 }}>
                  <select
                    defaultValue={order.status}
                    onChange={(e) => {
                      const next = e.target.value;
                      if (next === 'Cancelled' && !window.confirm('Cancel this order?')) {
                        e.target.value = order.status;
                        return;
                      }
                      changeStatus(order.id, next);
                    }}
                    disabled={saving === order.id}
                  >
                    {(STATUS_TRANSITIONS[order.status] || STATUS_OPTIONS).map((s) => (
                      <option key={s} value={s}>{s}</option>
                    ))}
                  </select>
                  <div style={{ display: 'flex', gap: 8 }}>
                    <input
                      placeholder="Driver ID"
                      defaultValue={order.driverId || ''}
                      id={`driver-${order.id}`}
                      list={`drivers-${order.id}`}
                    />
                    <datalist id={`drivers-${order.id}`}>
                      {drivers.map((driver) => (
                        <option key={driver.id} value={driver.id}>
                          {driver.name}
                        </option>
                      ))}
                    </datalist>
                    <button
                      onClick={() => {
                        const el = document.getElementById(`driver-${order.id}`);
                        assignDriver(order.id, el?.value || null);
                      }}
                      disabled={saving === order.id}
                    >
                      Assign
                    </button>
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
