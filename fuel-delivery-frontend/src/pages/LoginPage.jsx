import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import { api } from '../api';
import { useSession } from '../hooks/useSession';

export default function LoginPage() {
  const { authenticated, role, loading: sessionLoading } = useSession();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [mockRole, setMockRole] = useState('USER');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const normalizeRole = (role) => {
    if (!role) return null;
    const upper = String(role).toUpperCase();
    if (upper === 'ADMIN') return 'ADMIN';
    if (upper === 'DRIVER') return 'DRIVER';
    if (upper === 'USER' || upper === 'CUSTOMER') return 'USER';
    return null;
  };

  useEffect(() => {
    if (sessionLoading || !authenticated) return;
    if (role === 'ADMIN') navigate('/admin');
    else if (role === 'DRIVER') navigate('/driver');
    else navigate('/dashboard');
  }, [authenticated, role, sessionLoading, navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const response = await api.auth.login(email, password);
      const token = response.data?.token;
      if (token) localStorage.setItem('token', token);
      const rawRole = response.data?.role ?? response.data?.user?.role;
      const role = normalizeRole(rawRole);
      if (role) localStorage.setItem('role', role);
      toast.success('Login successful!');
      if (role === 'ADMIN') navigate('/admin');
      else if (role === 'DRIVER') navigate('/driver');
      else navigate('/dashboard');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  const applyMockRole = (role) => {
    setMockRole(role);
    if (role === 'ADMIN') setEmail('admin@example.com');
    else if (role === 'DRIVER') setEmail('driver@example.com');
    else setEmail('user@example.com');
  };

  return (
    <div style={{ maxWidth: '400px', margin: '50px auto', padding: '20px' }}>
      <h1>Login</h1>
      <div style={{ marginBottom: 12 }}>
        <div style={{ marginBottom: 6 }}>Quick role</div>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          {['ADMIN', 'DRIVER', 'USER'].map((role) => (
            <button
              key={role}
              type="button"
              onClick={() => applyMockRole(role)}
              style={{
                background: mockRole === role ? '#111' : '#eee',
                color: mockRole === role ? '#fff' : '#111',
                border: '1px solid #ddd',
                padding: '6px 10px',
                borderRadius: 4,
              }}
            >
              {role}
            </button>
          ))}
        </div>
      </div>
      <form onSubmit={handleSubmit}>
        <div style={{ marginBottom: '15px' }}>
          <label>Email:</label>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            style={{ width: '100%', padding: '8px' }}
          />
        </div>
        <div style={{ marginBottom: '15px' }}>
          <label>Password:</label>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            style={{ width: '100%', padding: '8px' }}
          />
        </div>
        <button type="submit" disabled={loading} style={{ width: '100%', padding: '10px' }}>
          {loading ? 'Logging in...' : 'Login'}
        </button>
      </form>
      <p>
        Don't have an account? <a href="/register">Register here</a>
      </p>
    </div>
  );
}
