import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { adminLogin } from '../../api/api';
import { useAuth } from '../../contexts/AuthContext';

function AdminLogin() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const { login } = useAuth();

  const handleLogin = async () => {
    if (!username || !password) {
      setError('Please enter username and password');
      return;
    }
    setLoading(true);
    setError('');
    try {
      const res = await adminLogin(username, password);
      login({ token: res.data.token, username: res.data.username, role: 'admin' });
      navigate('/admin');
    } catch (err) {
      setError('Invalid credentials. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  // ✅ Fix: replaced deprecated onKeyPress with onKeyDown
  const handleKeyDown = (e) => {
    if (e.key === 'Enter') handleLogin();
  };

  return (
    <div className="page-container page-center">
      <div className="login-card">
        <div className="login-icon">🔐</div>
        <h2 className="login-title">Admin Login</h2>
        <p className="login-subtitle">Gesture Vending Machine</p>

        {error && <div className="admin-message" role="alert">{error}</div>}

        <input
          className="input-field"
          type="text"
          placeholder="Username"
          value={username}
          onChange={(e) => setUsername(e.target.value)}
          onKeyDown={handleKeyDown}
        />
        <input
          className="input-field"
          type="password"
          placeholder="Password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          onKeyDown={handleKeyDown}
        />

        <button
          type="button"
          className="button button-primary transaction-button"
          onClick={handleLogin}
          disabled={loading}
        >
          {loading ? 'Logging in...' : 'Login →'}
        </button>

        {/* ✅ Fix: removed hardcoded "Default: admin / admin123" hint — not safe for production */}
      </div>
    </div>
  );
}

export default AdminLogin;
