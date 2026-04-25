# MVP Checklist

This checklist tracks the remaining work to reach a full MVP for the fuel delivery app.

## Backend Alignment
- [x] Auth login: `POST /auth/login` returns token and role (`ADMIN`/`DRIVER`/`USER`).
- [x] Auth verify: `GET /auth/verify` returns `{ valid, role }`.
- [x] Orders: `GET /orders` returns consistent order shape (`id`, `status`, `driverId`, `amount|liters`, `address`).
- [x] Create order: `POST /orders` accepts `liters` + `address` and returns the created order.
- [x] Update order: `PATCH /orders/:id` updates status (and other fields as needed).
- [x] Assign driver: `POST /orders/:id/assign` assigns `driverId` and returns updated order.
- [x] Payments: `POST /payments/intent` returns `{ clientSecret }` and persists paid state.
- [x] Tracking: `GET /drivers/:id/location` and/or `WS /tracking?driverId=...` returns coordinates.
- [x] Driver GPS HTTP payload spec defined and verified.
- [x] Permissions: enforce role-based access and status transition rules on the server.

## Frontend Sync
- [x] Replace local `paidOrders` storage with real order payment status from API.
- [x] Disable Pay when order is paid (using server state).
- [ ] Confirm role-based UI behavior matches backend permissions.

## UX Polish
- [x] Verify all role landing pages and redirects.
- [x] Complete remaining empty/error states for all flows.
- [x] Confirm tracking UI behavior on no-signal or error cases.

## Smoke Tests
- [x] Admin: login, view orders, assign driver, update status.
- [x] Driver: login, view assigned orders, update status.
- [x] User: login, create order, track order, trigger payment.
