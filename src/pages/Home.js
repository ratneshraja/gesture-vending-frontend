import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useGesture } from '../contexts/GestureContext';
import { useCart } from '../contexts/CartContext';

function Home() {
  const navigate = useNavigate();
  const { registerGestureHandler, unregisterGestureHandler } = useGesture();
  const { getItemCount } = useCart();

  useEffect(() => {
    const handleGesture = (gesture) => {
      if (gesture === 'POINT' || gesture === 'PEACE' || gesture === 'FIST') {
        navigate('/categories');
      }
    };

    registerGestureHandler(handleGesture);
    return () => unregisterGestureHandler();
  }, [navigate, registerGestureHandler, unregisterGestureHandler]);

  return (
    <div className="page-container page-center">
      <div className="hero-card">
        <div className="hero-title">🤖 Gesture Vending Machine</div>
        <p className="hero-subtitle">Touch-free shopping powered by AI gestures</p>
        <div className="hero-actions">
          <button type="button" className="button button-primary" onClick={() => navigate('/categories')}>
            Start Shopping →
          </button>
          <button type="button" className="button button-secondary" onClick={() => navigate('/cart')}>
            Cart ({getItemCount()})
          </button>
          <button type="button" className="button button-secondary" onClick={() => navigate('/admin/login')}>
            Admin Login
          </button>
        </div>
        <p className="page-hint">☝️ Point or ✌️ Peace to start shopping</p>
      </div>
    </div>
  );
}

export default Home;
