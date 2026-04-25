// Type definitions
export type User = { email: string; id: number; role: 'ADMIN' | 'DRIVER' | 'USER' };
export type Order = { id: number | string; status: string; amount: number; address: string };
export type Driver = { id: string; name: string; phone: string };

type ApiResponse<T> = Promise<{ data: T }>;

const safeLocalStorage = () => (typeof window !== 'undefined' && window.localStorage) ? window.localStorage : null;

export const mockLogin = (email: string, _password: string): ApiResponse<{ token: string; user: User }> => {
  const lowered = email ? email.toLowerCase() : '';
  const role: User['role'] = lowered.includes('admin') ? 'ADMIN' : lowered.includes('driver') ? 'DRIVER' : 'USER';
  const token = `mock-token-${role}-${Date.now()}`;
  const user: User = { email, id: 1, role };
  const ls = safeLocalStorage();
  if (ls) ls.setItem('token', token);
  return Promise.resolve({ data: { token, user } });
};

export const mockRegister = (_email: string, _password: string): ApiResponse<{ message: string }> => {
  return Promise.resolve({ data: { message: 'Registration successful' } });
};

export const mockFetchProfile = (): ApiResponse<User> => {
  try {
    const ls = safeLocalStorage();
    const token = ls ? ls.getItem('token') : null;
    let role: User['role'] = 'USER';
    if (token && token.startsWith('mock-token-')) {
      const parts = token.split('-');
      role = (parts[2] as User['role']) || 'USER';
    }
    return Promise.resolve({ data: { email: 'user@example.com', id: 1, role } });
  } catch (e) {
    return Promise.resolve({ data: { email: 'user@example.com', id: 1, role: 'USER' } });
  }
};

// maintain in-memory orders so createOrder affects fetchOrders
let orders: Order[] = [
  { id: 1, status: 'Pending', amount: 50, address: '123 A St' },
  { id: 2, status: 'Completed', amount: 75, address: '456 B Ave' },
];

// simple in-memory drivers list for mock mode
let drivers: Driver[] = [
  { id: 'd1', name: 'Alice Driver', phone: '+10000000001' },
  { id: 'd2', name: 'Bob Driver', phone: '+10000000002' },
];

export const mockFetchOrders = (): ApiResponse<Order[]> => {
  return Promise.resolve({ data: orders });
};

export const mockVerifyToken = (): ApiResponse<{ valid: boolean }> => {
  return Promise.resolve({ data: { valid: true } });
};

type CreateOrderPayload = { liters?: number | string; address?: string };

export const mockCreateOrder = (order: CreateOrderPayload): ApiResponse<Order> => {
  const created: Order = {
    id: Date.now(),
    status: 'Pending',
    amount: Number(order.liters) || 0,
    address: order.address || '',
  };
  orders = [created, ...orders];
  return Promise.resolve({ data: created });
};

export const mockUpdateOrder = (id: string | number, patch: Partial<Order>): ApiResponse<Order> => {
  const idx = orders.findIndex((o) => String(o.id) === String(id));
  if (idx === -1) return Promise.reject(new Error('Order not found'));
  const current = orders[idx];
  const updated = { ...current, ...patch };
  orders[idx] = updated;
  return Promise.resolve({ data: updated });
};

export const mockFetchDrivers = (): ApiResponse<Driver[]> => {
  return Promise.resolve({ data: drivers });
};

type CreateDriverPayload = { name: string; phone: string };

export const mockCreateDriver = (payload: CreateDriverPayload): ApiResponse<Driver> => {
  const d: Driver = { id: `d${Date.now()}`, name: payload.name, phone: payload.phone };
  drivers = [d, ...drivers];
  return Promise.resolve({ data: d });
};

export const mockDeleteDriver = (id: string): ApiResponse<{ success: boolean }> => {
  drivers = drivers.filter((d) => String(d.id) !== String(id));
  return Promise.resolve({ data: { success: true } });
};
