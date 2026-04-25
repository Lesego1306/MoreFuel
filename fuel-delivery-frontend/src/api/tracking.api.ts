import { http } from "./client";
import type { Coordinates } from "../domain";

export async function fetchDriverLocation(
  driverId: string
): Promise<Coordinates> {
  const res = await http.get(`/drivers/${driverId}/location`);
  return res.data;
}
