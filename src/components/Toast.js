import React, { useEffect, useState } from 'react';

const Toast = ({ message, type = 'success', onClose }) => {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (!message) return;
    setVisible(true);
    const timer = setTimeout(() => {
      setVisible(false);
      setTimeout(onClose, 300); // wait for fade out animation
    }, 3000);
    return () => clearTimeout(timer);
  }, [message, onClose]);

  if (!message) return null;

  const icons = {
    success: '✅',
    error: '❌',
    warning: '⚠️',
    info: 'ℹ️',
  };

  const colors = {
    success: '#4ecca3',
    error: '#e94560',
    warning: '#f7b731',
    info: '#a29bfe',
  };

  return (
    <div style={{
      ...toastStyles.container,
      borderLeft: `4px solid ${colors[type]}`,
      opacity: visible ? 1 : 0,
      transform: visible ? 'translateY(0)' : 'translateY(20px)',
    }}>
      <span style={{ fontSize: '1.1rem' }}>{icons[type]}</span>
      <span style={toastStyles.message}>{message}</span>
      <button style={toastStyles.close} onClick={() => { setVisible(false); setTimeout(onClose, 300); }}>✕</button>
    </div>
  );
};

const toastStyles = {
  container: {
    position: 'fixed',
    bottom: '24px',
    left: '50%',
    transform: 'translateX(-50%)',
    background: 'rgba(15, 52, 96, 0.98)',
    color: '#fff',
    padding: '14px 20px',
    borderRadius: '12px',
    display: 'flex',
    alignItems: 'center',
    gap: '10px',
    zIndex: 99999,
    boxShadow: '0 8px 32px rgba(0,0,0,0.4)',
    backdropFilter: 'blur(10px)',
    minWidth: '280px',
    maxWidth: '480px',
    transition: 'opacity 0.3s ease, transform 0.3s ease',
  },
  message: {
    flex: 1,
    fontSize: '0.9rem',
    lineHeight: '1.4',
  },
  close: {
    background: 'transparent',
    border: 'none',
    color: '#aaa',
    cursor: 'pointer',
    fontSize: '0.85rem',
    padding: '0 4px',
    flexShrink: 0,
  },
};

// ✅ Custom hook for easy toast usage
export const useToast = () => {
  const [toast, setToast] = useState({ message: '', type: 'success' });

  const showToast = (message, type = 'success') => {
    setToast({ message, type });
  };

  const clearToast = () => setToast({ message: '', type: 'success' });

  return { toast, showToast, clearToast };
};

export default Toast;