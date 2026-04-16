import React, { useEffect, useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { placeOrder } from '../api/api';
import { useCart } from '../contexts/CartContext';
import Toast, { useToast } from '../components/Toast';

function Transaction() {
  const [status, setStatus] = useState('processing');
  const [order, setOrder] = useState(null);
  const [orderItemsCount, setOrderItemsCount] = useState(0);
  const [countdown, setCountdown] = useState(3);
  const navigate = useNavigate();
  const calledRef = useRef(false);
  const { cart, clearCart } = useCart();
  const { toast, showToast, clearToast } = useToast();

  useEffect(() => {
    if (calledRef.current) return;
    calledRef.current = true;
    if (cart.length === 0) { navigate('/'); return; }

    const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
    setOrderItemsCount(totalItems);

    const orderRequest = {
      items: cart.map(item => ({ productId: item.product.id, quantity: item.quantity }))
    };

    placeOrder(orderRequest)
      .then((res) => {
        setOrder(res.data);
        setStatus('success');
        clearCart();
        showToast('Order placed successfully!', 'success');
      })
      .catch(() => {
        setStatus('error');
        showToast('Order failed. Please try again.', 'error');
      });
  }, [navigate, cart, clearCart]);

  useEffect(() => {
    if (status !== 'success') return;
    const interval = setInterval(() => {
      setCountdown(c => {
        if (c <= 1) { clearInterval(interval); navigate('/'); return 0; }
        return c - 1;
      });
    }, 1000);
    return () => clearInterval(interval);
  }, [status, navigate]);

  return (
    <div className="page-container page-center">
      <Toast message={toast.message} type={toast.type} onClose={clearToast} />
      <div className="transaction-card">
        {status === 'processing' && (
          <>
            <div className="transaction-icon">⏳</div>
            <h2 className="transaction-title">Processing your order...</h2>
            <p className="transaction-subtitle">Please wait</p>
          </>
        )}
        {status === 'success' && (
          <>
            <div className="transaction-icon">✅</div>
            <h2 className="transaction-title">Order Confirmed!</h2>
            <p className="transaction-info">Items ordered: {orderItemsCount}</p>
            <p className="transaction-total">Total Paid: ₹{order?.totalPrice}</p>
            <p className="transaction-subtitle">Please collect your items from the dispensing slot.</p>
            <div className="transaction-countdown-ring">{countdown}</div>
            <p className="transaction-redirect-note">Returning to home in {countdown}s...</p>
            <button type="button" className="button button-primary transaction-button" onClick={() => navigate('/')}>
              🏠 Back to Home now
            </button>
          </>
        )}
        {status === 'error' && (
          <>
            <div className="transaction-icon">❌</div>
            <h2 className="transaction-title">Order Failed</h2>
            <p className="transaction-subtitle">Something went wrong. Please try again.</p>
            <button type="button" className="button button-secondary transaction-button" onClick={() => navigate(-1)}>
              ← Try Again
            </button>
          </>
        )}
      </div>
    </div>
  );
}

export default Transaction;