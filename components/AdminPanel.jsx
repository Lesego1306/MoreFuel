import React, { useEffect, useState } from 'react';
import axios from 'axios';

function AdminPanel() {
  const [orders, setOrders] = useState([]);
  const [drivers, setDrivers] = useState([]);

  useEffect(() => {
    axios.get('http://localhost:5000/orders', { withCredentials: true })
      .then(res => setOrders(res.data));
    axios.get('http://localhost:5000/drivers', { withCredentials: true })
      .then(res => setDrivers(res.data));
  }, []);

  const assignDriver = (orderId, driverId) => {
    axios.patch(`http://localhost:5000/orders/${orderId}`, { driver_id: driverId }, { withCredentials: true })
      .then(() => alert('Driver assigned successfully!'));
  };

  return (
    <div>
      <h2>Admin Panel</h2>
      {orders.map(order => (
        <div key={order.id} style={{ border: '1px solid gray', margin: '10px', padding: '10px' }}>
          <p><strong>Customer:</strong> {order.customer}</p>
          <p><strong>Fuel:</strong> {order.fuel_type} - {order.quantity}L</p>
          <p><strong>Status:</strong> {order.status}</p>
          <label>Assign Driver:</label>
          <select onChange={e => assignDriver(order.id, e.target.value)}>
            <option>Select driver</option>
            {drivers.filter(d => d.available).map(d => (
              <option key={d.id} value={d.id}>{d.name}</option>
            ))}
          </select>
        </div>
      ))}
    </div>
  );
}

export default AdminPanel;