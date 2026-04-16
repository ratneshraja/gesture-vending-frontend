import React from 'react';
import { useNavigate } from 'react-router-dom';

// ✅ No PIN required — customers access the app freely
function Login() {
  const navigate = useNavigate();

  return (
    <div className="page-container page-center">
      <div className="login-card">
        <div className="login-icon">🛒</div>
        <h2 className="login-title">Welcome!</h2>
        <p className="login-subtitle">Browse and shop using gestures</p>

        <button
          type="button"
          className="button button-primary transaction-button"
          onClick={() => navigate('/categories')}
        >
          Start Shopping →
        </button>
      </div>
    </div>
  );
}

export default Login;