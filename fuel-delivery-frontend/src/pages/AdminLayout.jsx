import React from 'react';
import { Outlet, Link } from 'react-router-dom';

export default function AdminLayout() {
  return (
    <div style={{ display: 'flex', minHeight: '80vh' }}>
      <aside style={{ width: 220, padding: 20, borderRight: '1px solid #eee' }}>
        <h3>Admin</h3>
        <nav style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          <Link to="/admin">Overview</Link>
          <Link to="/admin/drivers">Drivers</Link>
        </nav>
      </aside>
      <main style={{ flex: 1, padding: 20 }}>
        <Outlet />
      </main>
    </div>
  );
}
