import React, { useEffect, useState } from "react";
import { toast } from "react-toastify";
import {
  fetchDrivers,
  createDriver,
  deleteDriver,
} from "../services/driver.service";

export default function DriversPage() {
  const [drivers, setDrivers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [removing, setRemoving] = useState(null);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");

  const load = async () => {
    setLoading(true);
    try {
      const items = await fetchDrivers();
      setDrivers(items);
    } catch (err) {
      console.error(err);
      toast.error("Failed to load drivers");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!name.trim() || !phone.trim()) {
      toast.error("Name and phone are required");
      return;
    }
    setSaving(true);
    try {
      const created = await createDriver({ name: name.trim(), phone: phone.trim() });
      setDrivers((prev) => [created, ...prev]);
      setName("");
      setPhone("");
      toast.success("Driver added");
    } catch (err) {
      console.error(err);
      toast.error("Failed to add driver");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    setRemoving(id);
    try {
      await deleteDriver(id);
      setDrivers((prev) => prev.filter((d) => String(d.id) !== String(id)));
      toast.success("Driver removed");
    } catch (err) {
      console.error(err);
      toast.error("Failed to remove driver");
    } finally {
      setRemoving(null);
    }
  };

  return (
    <div style={{ maxWidth: 900, margin: "0 auto", padding: 20 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <h1>Drivers</h1>
        <button type="button" onClick={load} disabled={loading}>
          Refresh
        </button>
      </div>

      <form onSubmit={handleSubmit} style={{ marginBottom: 20 }}>
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
          <input
            placeholder="Driver name"
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
          <input
            placeholder="Phone number"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
          />
          <button type="submit" disabled={saving}>
            {saving ? "Saving..." : "Add Driver"}
          </button>
        </div>
      </form>

      {loading ? (
        <p>Loading drivers...</p>
      ) : drivers.length === 0 ? (
        <p>No drivers available.</p>
      ) : (
        <div>
          {drivers.map((driver) => (
            <div
              key={driver.id}
              style={{
                border: "1px solid #ddd",
                padding: 12,
                marginBottom: 10,
                borderRadius: 6,
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
              }}
            >
              <div>
                <div>
                  <strong>{driver.name}</strong>
                </div>
                <div>ID: {driver.id}</div>
                <div>Phone: {driver.phone}</div>
              </div>
              <button
                type="button"
                onClick={() => handleDelete(driver.id)}
                disabled={removing === driver.id}
              >
                {removing === driver.id ? "Removing..." : "Remove"}
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
