import React, { useState } from 'react';
import axios from 'axios';

function CustomerView() {
  const [address, setAddress] = useState('');
  const [fuelType, setFuelType] = useState('');
  const [quantity, setQuantity] = useState('');

  const handlePlaceOrder = async () => {
    try {
      await axios.post('http://localhost:5000/orders', {
        address,
        fuel_type: fuelType,
        quantity,
      }, { withCredentials: true });
      alert('Order placed successfully!');
    } catch (err) {
      alert('Order failed.');
    }
  };

  return (
    <div>
      <h2>Place Fuel Order</h2>
      <input placeholder="Address" onChange={e => setAddress(e.target.value)} />
      <input placeholder="Fuel Type" onChange={e => setFuelType(e.target.value)} />
      <input placeholder="Quantity (liters)" type="number" onChange={e => setQuantity(e.target.value)} />
      <button onClick={handlePlaceOrder}>Place Order</button>
    </div>
  );
}

export default CustomerView;
import { toast } from 'react-toastify';

toast.success('Order placed!');
toast.error('Failed to update order');