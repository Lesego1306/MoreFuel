import type { Coordinates } from "../domain";

let ws: WebSocket | null = null;
let pollId: number | null = null;

export function startTracking(
  driverId: string,
  onUpdate: (coords: Coordinates | null) => void
) {
  if (typeof window === "undefined") return;

  try {
    const scheme = location.protocol === "https:" ? "wss" : "ws";
    ws = new WebSocket(`${scheme}://${location.host}/api/tracking?driverId=${encodeURIComponent(driverId)}`);

    ws.onmessage = (ev) => {
      try {
        const payload = JSON.parse(ev.data);
        if (payload && typeof payload.latitude === "number" && typeof payload.longitude === "number") {
          onUpdate({ latitude: payload.latitude, longitude: payload.longitude });
        }
      } catch {
        // ignore malformed messages
      }
    };

    ws.onclose = () => {
      ws = null;
    };
    ws.onerror = () => {};
  } catch {
    pollId = window.setInterval(async () => {
      try {
        const res = await fetch(`/api/tracking?driverId=${encodeURIComponent(driverId)}`);
        if (!res.ok) return;
        const data = await res.json();
        if (data && typeof data.latitude === "number" && typeof data.longitude === "number") {
          onUpdate({ latitude: data.latitude, longitude: data.longitude });
        }
      } catch {
        // ignore network errors
      }
    }, 3000);
  }
}

export function stopTracking() {
  if (ws) {
    ws.close();
    ws = null;
  }
  if (pollId != null) {
    clearInterval(pollId);
    pollId = null;
  }
}