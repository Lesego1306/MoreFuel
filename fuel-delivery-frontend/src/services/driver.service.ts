import { api } from "../api";
import type { Driver } from "../api/drivers.api";

const STORAGE_KEY = "fuel-delivery-drivers";

function loadLocal(): Driver[] {
  if (typeof localStorage === "undefined") return [];
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function saveLocal(drivers: Driver[]): void {
  if (typeof localStorage === "undefined") return;
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(drivers));
  } catch {
    // ignore storage errors
  }
}

export async function fetchDrivers(): Promise<Driver[]> {
  try {
    const drivers = await api.drivers.fetchDrivers();
    saveLocal(drivers);
    return drivers;
  } catch {
    return loadLocal();
  }
}

export async function createDriver(payload: {
  name: string;
  phone: string;
}): Promise<Driver> {
  try {
    const created = await api.drivers.createDriver(payload);
    const next = [created, ...loadLocal()];
    saveLocal(next);
    return created;
  } catch {
    const created: Driver = {
      id: `local-${Date.now()}`,
      name: payload.name,
      phone: payload.phone,
    };
    const next = [created, ...loadLocal()];
    saveLocal(next);
    return created;
  }
}

export async function deleteDriver(id: string | number): Promise<void> {
  try {
    await api.drivers.deleteDriver(id);
  } catch {
    // ignore API errors and fall back to local delete
  } finally {
    const next = loadLocal().filter((d) => String(d.id) !== String(id));
    saveLocal(next);
  }
}
