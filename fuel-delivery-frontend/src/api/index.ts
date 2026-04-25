import * as auth from "./auth.api/auth.api";
import * as drivers from "./drivers.api";
import * as orders from "./orders.api/orders.api";
import * as payments from "./payments.api";
import * as tracking from "./tracking.api";

export const api = {
  auth,
  drivers,
  orders,
  payments,
  tracking,
};

export type { UserRole } from "./auth.api/auth.api";
