import { http } from "./client";

export type Driver = {
  id: string | number;
  name: string;
  phone: string;
};

export async function fetchDrivers(): Promise<Driver[]> {
  const res = await http.get("/drivers");
  return res.data;
}

export async function createDriver(payload: {
  name: string;
  phone: string;
}): Promise<Driver> {
  const res = await http.post("/drivers", payload);
  return res.data;
}

export async function deleteDriver(
  id: string | number
): Promise<{ success: boolean }> {
  const res = await http.delete(`/drivers/${id}`);
  return res.data;
}
