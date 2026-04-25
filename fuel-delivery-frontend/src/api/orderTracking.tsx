import { useEffect, useState } from "react";
import { startTracking, stopTracking } from "../services/tracking.services";
import type { Coordinates } from "../domain";

export default function OrderTracking({ driverId }: { driverId: string }) {
  const [coords, setCoords] = useState<Coordinates | null>(null);
  const [lastUpdated, setLastUpdated] = useState<string | null>(null);
  const [statusMessage, setStatusMessage] = useState("Waiting for driver...");
  const [retryTick, setRetryTick] = useState(0);

  useEffect(() => {
    let timeoutId: number | null = null;

    setStatusMessage("Waiting for driver...");
    timeoutId = window.setTimeout(() => {
      setStatusMessage("No location updates yet.");
    }, 10000);

    startTracking(driverId, (next) => {
      setCoords(next);
      if (next) {
        setLastUpdated(new Date().toLocaleTimeString());
        setStatusMessage("");
        if (timeoutId != null) {
          clearTimeout(timeoutId);
          timeoutId = null;
        }
      }
    });
    return () => {
      if (timeoutId != null) clearTimeout(timeoutId);
      stopTracking();
    };
  }, [driverId, retryTick]);

  if (!coords) return <p>{statusMessage}</p>;

  const lat = coords.latitude.toFixed(5);
  const lng = coords.longitude.toFixed(5);
  const mapUrl = `https://www.google.com/maps?q=${lat},${lng}`;
  const mapImage = `https://staticmap.openstreetmap.de/staticmap.php?center=${lat},${lng}&zoom=15&size=360x200&markers=${lat},${lng},red-pushpin`;

  return (
    <div>
      <p>Latitude: {lat}</p>
      <p>Longitude: {lng}</p>
      {lastUpdated ? <p>Last update: {lastUpdated}</p> : null}
      <div style={{ marginBottom: 8 }}>
        <img
          src={mapImage}
          alt={`Driver location ${lat}, ${lng}`}
          style={{ width: "100%", maxWidth: 360, borderRadius: 6 }}
        />
      </div>
      <button
        type="button"
        onClick={() => {
          setCoords(null);
          setLastUpdated(null);
          setStatusMessage("Retrying...");
          setRetryTick((prev) => prev + 1);
        }}
        style={{ marginRight: 8 }}
      >
        Retry tracking
      </button>
      <a href={mapUrl} target="_blank" rel="noreferrer">
        Open in Maps
      </a>
    </div>
  );
}
