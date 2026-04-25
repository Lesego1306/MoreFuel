# Fuel Delivery Backend (scaffold)

This is a minimal scaffold for the fuel-delivery backend. It includes an Express server with Socket.IO and simple mock endpoints for auth and orders.

Quick start (Windows PowerShell):

```powershell
cd c:\Users\messi\miniforge3\Scripts\fuel-delivery-backend
npm install
npm run dev
```

API:
- GET `/api` - API root
- POST `/api/auth/login` - mock login (returns token)
- POST `/api/orders` - create mock order (also broadcasts `order:created` over Socket.IO)
- POST `/api/drivers/:driverId/location` - store driver GPS location (see payload below)
- GET `/api/drivers/:driverId/location` - latest driver location
- GET `/api/tracking?driverId=...` - latest driver location (polling helper)

WebSocket:
- connect to `http://localhost:5000` and listen for `order:created`, `driver:location` events

Driver GPS payload (mobile app):

Endpoint:
- `POST /api/drivers/:driverId/location`

Headers:
- `Content-Type: application/json`
- `Authorization: Bearer <token>` (optional if you aren’t enforcing auth yet)

Body:
```
{
  "latitude": 37.77493,
  "longitude": -122.41942,
  "accuracy": 12.5,
  "timestamp": "2026-01-18T10:15:30.000Z"
}
```

Response (200):
```
{
  "latitude": 37.77493,
  "longitude": -122.41942,
  "accuracy": 12.5,
  "updatedAt": "2026-01-18T10:15:30.000Z"
}
```
