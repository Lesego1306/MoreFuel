require('dotenv').config();
const express = require('express');
const { createServer } = require('http');
const cors = require('cors');
const { Server } = require('socket.io');

const app = express();
app.use(cors());
app.use(express.json());

const server = createServer(app);
const io = new Server(server, {
  cors: { origin: process.env.CORS_ORIGIN || '*' }
});

// In-memory stores for demo
let orders = [
  { id: 1, status: 'Pending', amount: 50, address: '123 A St', paid: false },
  { id: 2, status: 'Completed', amount: 75, address: '456 B Ave', paid: true }
];
const driverLocations = new Map();

// WebSocket handlers
io.on('connection', (socket) => {
  console.log('socket connected', socket.id);

  socket.on('joinOrderRoom', (orderId) => {
    const room = `order:${orderId}`;
    socket.join(room);
  });

  socket.on('driver:location:update', (payload) => {
    // payload: { orderId?, driverId?, lat, lng, accuracy?, timestamp? }
    if (!payload || typeof payload.lat !== 'number' || typeof payload.lng !== 'number') return;
    const driverId = payload.driverId || payload.orderId;
    const updatedAt = payload.timestamp || new Date().toISOString();
    if (driverId) {
      driverLocations.set(String(driverId), {
        latitude: payload.lat,
        longitude: payload.lng,
        accuracy: typeof payload.accuracy === 'number' ? payload.accuracy : undefined,
        updatedAt
      });
    }
    if (payload.orderId) {
      io.to(`order:${payload.orderId}`).emit('driver:location', payload);
    }
  });

  socket.on('disconnect', () => {
    // console.log('socket disconnected', socket.id);
  });
});

// Basic API
app.get('/api', (req, res) => {
  res.json({ ok: true, message: 'Fuel delivery API', endpoints: ['/api/orders', '/api/auth/login'] });
});

const STATUS_TRANSITIONS = {
  Pending: ['Pending', 'Assigned', 'Cancelled'],
  Assigned: ['Assigned', 'In Transit', 'Cancelled'],
  'In Transit': ['In Transit', 'Completed', 'Cancelled'],
  Completed: ['Completed'],
  Cancelled: ['Cancelled']
};

function getRole(req) {
  const auth = req.headers.authorization || '';
  const token = auth.startsWith('Bearer ') ? auth.slice(7) : null;
  if (!token) return null;
  if (token.startsWith('token-') || token.startsWith('mock-token-')) {
    const parts = token.split('-');
    return parts[1] || null;
  }
  return null;
}

function requireRole(roles) {
  return (req, res, next) => {
    const role = getRole(req);
    if (!role || !roles.includes(role)) {
      return res.status(403).json({ message: 'Forbidden' });
    }
    req.userRole = role;
    return next();
  };
}

// Auth (mock)
app.post('/api/auth/register', (req, res) => {
  const { email } = req.body;
  // naive demo response
  res.json({ message: 'Registration successful', email });
});

app.post('/api/auth/login', (req, res) => {
  const { email } = req.body;
  const lowered = String(email || '').toLowerCase();
  const role = lowered.includes('admin')
    ? 'ADMIN'
    : lowered.includes('driver')
      ? 'DRIVER'
      : 'USER';
  const token = `token-${role}-${Date.now()}`;
  res.json({ token, user: { email, id: 1, role } });
});

app.get('/api/auth/verify', (req, res) => {
  const auth = req.headers.authorization || '';
  const token = auth.startsWith('Bearer ') ? auth.slice(7) : null;
  if (!token || !token.startsWith('token-')) {
    return res.json({ valid: false });
  }
  const parts = token.split('-');
  const role = parts[1] || 'USER';
  res.json({ valid: true, role });
});

app.get('/api/user/profile', (req, res) => {
  res.json({ email: 'user@example.com', id: 1 });
});

// Orders
app.get('/api/orders', requireRole(['ADMIN', 'DRIVER', 'USER']), (req, res) => {
  res.json(orders);
});

app.post('/api/orders', requireRole(['ADMIN', 'USER']), (req, res) => {
  const { liters, address } = req.body;
  const order = {
    id: Date.now(),
    status: 'Pending',
    amount: Number(liters) || 0,
    address: address || '',
    paid: false
  };
  orders.unshift(order);
  // broadcast to drivers / clients
  io.emit('order:created', order);
  res.json(order);
});

app.patch('/api/orders/:id', requireRole(['ADMIN', 'DRIVER']), (req, res) => {
  const { id } = req.params;
  const idx = orders.findIndex((o) => String(o.id) === String(id));
  if (idx === -1) return res.status(404).json({ message: 'Order not found' });

  const patch = req.body || {};
  const current = orders[idx];

  if (patch.status && !(STATUS_TRANSITIONS[current.status] || []).includes(patch.status)) {
    return res.status(400).json({ message: 'Invalid status transition' });
  }

  if (req.userRole === 'DRIVER') {
    // Drivers can only update status in this mock
    Object.keys(patch).forEach((key) => {
      if (key !== 'status') delete patch[key];
    });
  }

  const updated = { ...current, ...patch };
  orders[idx] = updated;
  io.emit('order:updated', updated);
  res.json(updated);
});

app.post('/api/orders/:id/assign', requireRole(['ADMIN']), (req, res) => {
  const { id } = req.params;
  const { driverId } = req.body || {};
  const idx = orders.findIndex((o) => String(o.id) === String(id));
  if (idx === -1) return res.status(404).json({ message: 'Order not found' });

  const updated = { ...orders[idx], driverId };
  orders[idx] = updated;
  io.emit('order:updated', updated);
  res.json(updated);
});

// Payments (mock)
app.post('/api/payments/intent', requireRole(['ADMIN', 'USER']), (req, res) => {
  const { orderId, amount } = req.body || {};
  const idx = orders.findIndex((o) => String(o.id) === String(orderId));
  if (idx === -1) return res.status(404).json({ message: 'Order not found' });

  const normalizedAmount = Number(amount);
  if (!normalizedAmount || Number.isNaN(normalizedAmount)) {
    return res.status(400).json({ message: 'Invalid amount' });
  }

  const updated = { ...orders[idx], paid: true };
  orders[idx] = updated;
  io.emit('order:updated', updated);

  res.json({ clientSecret: `mock_client_secret_${orderId}` });
});

// Tracking (mock)
app.post('/api/drivers/:id/location', requireRole(['ADMIN', 'DRIVER']), (req, res) => {
  const { id } = req.params;
  const { latitude, longitude, lat, lng, accuracy, timestamp } = req.body || {};
  const latValue = typeof latitude === 'number' ? latitude : lat;
  const lngValue = typeof longitude === 'number' ? longitude : lng;

  if (typeof latValue !== 'number' || typeof lngValue !== 'number') {
    return res.status(400).json({ message: 'latitude/longitude are required' });
  }

  const coords = {
    latitude: latValue,
    longitude: lngValue,
    accuracy: typeof accuracy === 'number' ? accuracy : undefined,
    updatedAt: timestamp || new Date().toISOString()
  };
  driverLocations.set(String(id), coords);
  io.emit('driver:location', { driverId: id, lat: latValue, lng: lngValue });
  res.json(coords);
});

app.get('/api/drivers/:id/location', (req, res) => {
  const { id } = req.params;
  const coords = driverLocations.get(String(id));
  if (!coords) return res.status(404).json({ message: 'Location not found' });
  res.json(coords);
});

app.get('/api/tracking', (req, res) => {
  const driverId = String(req.query.driverId || '');
  if (!driverId) return res.status(400).json({ message: 'driverId is required' });
  const coords = driverLocations.get(driverId);
  if (!coords) return res.status(404).json({ message: 'Location not found' });
  res.json(coords);
});

const PORT = process.env.PORT || 5000;
server.listen(PORT, () => console.log(`Backend running on port ${PORT}`));
