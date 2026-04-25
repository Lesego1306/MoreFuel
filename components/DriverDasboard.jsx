import React, { useEffect, useState } from 'react';
import axios from 'axios';

function DriverDashboard() {
  const [orders, setOrders] = useState([]);

  useEffect(() => {
    axios.get('http://localhost:5000/orders', { withCredentials: true })
      .then(res => {
        // Filter logic can go here based on driver assignment (optional)
        setOrders(res.data);
      });
  }, []);

  return (
    <div>
      <h2>Driver Dashboard</h2>
      {orders.map(order => (
        <div key={order.id} style={{ border: '1px solid #ccc', margin: '10px', padding: '8px' }}>
          <p><strong>Customer:</strong> {order.customer}</p>
          <p><strong>Address:</strong> {order.address}</p>
          <p><strong>Fuel:</strong> {order.fuel_type} - {order.quantity}L</p>
          <p><strong>Status:</strong> {order.status}</p>
          <button onClick={() => updateStatus(order.id, 'Delivered')}>Mark as Delivered</button>
        </div>
      ))}
    </div>
  );

  function updateStatus(orderId, newStatus) {
    axios.patch(`http://localhost:5000/orders/${orderId}`, { status: newStatus }, { withCredentials: true })
      .then(() => alert('Status updated!'));
  }
}

export default DriverDashboard;

