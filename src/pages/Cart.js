import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useCart } from '../contexts/CartContext';
import { useGesture } from '../contexts/GestureContext';

function Cart() {
  const { cart, removeFromCart, updateQuantity, getTotal, clearCart } = useCart();
  const navigate = useNavigate();
  const { registerGestureHandler, unregisterGestureHandler } = useGesture();
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [gestureMode, setGestureMode] = useState('navigate'); // 'navigate' | 'quantity'
  const [flashAction, setFlashAction] = useState('');

  const flash = (msg) => {
    setFlashAction(msg);
    setTimeout(() => setFlashAction(''), 1200);
  };

  React.useEffect(() => {
    if (cart.length === 0) return;

    const handleGesture = (gesture) => {
      const currentItem = cart[selectedIndex];

      if (gestureMode === 'navigate') {
        if (gesture === 'POINT') {
          // Move selection down
          setSelectedIndex((prev) => {
            const next = (prev + 1) % cart.length;
            flash(`Selected: ${cart[next]?.product?.name}`);
            return next;
          });
        } else if (gesture === 'FIST') {
          // Move selection up
          setSelectedIndex((prev) => {
            const next = (prev - 1 + cart.length) % cart.length;
            flash(`Selected: ${cart[next]?.product?.name}`);
            return next;
          });
        } else if (gesture === 'PEACE') {
          // Checkout
          navigate('/transaction');
        } else if (gesture === 'OPEN') {
          // Switch to quantity mode
          setGestureMode('quantity');
          flash(`Adjusting: ${currentItem?.product?.name}`);
        }
      } else if (gestureMode === 'quantity') {
        if (gesture === 'POINT') {
          // Increase quantity
          if (currentItem) {
            updateQuantity(currentItem.product.id, currentItem.quantity + 1);
            flash(`+1 ${currentItem.product.name}`);
          }
        } else if (gesture === 'FIST') {
          // Decrease quantity
          if (currentItem) {
            updateQuantity(currentItem.product.id, currentItem.quantity - 1);
            flash(`-1 ${currentItem.product.name}`);
          }
        } else if (gesture === 'PEACE') {
          // Remove item
          if (currentItem) {
            flash(`Removed: ${currentItem.product.name}`);
            removeFromCart(currentItem.product.id);
            setSelectedIndex(0);
          }
        } else if (gesture === 'OPEN') {
          // Back to navigate mode
          setGestureMode('navigate');
          flash('Navigation mode');
        }
      }
    };

    registerGestureHandler(handleGesture);
    return () => unregisterGestureHandler();
  }, [
    navigate, cart, selectedIndex, gestureMode,
    registerGestureHandler, unregisterGestureHandler,
    updateQuantity, removeFromCart
  ]);

  if (cart.length === 0) {
    return (
      <div style={styles.container}>
        <div style={styles.card}>
          <div style={styles.emoji}>🛒</div>
          <h2 style={{ color: '#fff' }}>Your cart is empty</h2>
          <button style={styles.btn} onClick={() => navigate('/')}>Continue Shopping</button>
        </div>
      </div>
    );
  }

  return (
    <div style={styles.container}>
      <div style={styles.card}>
        <h2 style={styles.title}>Your Cart</h2>

        {/* Gesture Mode Indicator */}
        <div style={styles.modeBadge(gestureMode)}>
          {gestureMode === 'navigate' ? '🧭 Navigate Mode' : '✏️ Quantity Mode'}
        </div>

        {/* Flash Action Feedback */}
        {flashAction && (
          <div style={styles.flashBanner}>{flashAction}</div>
        )}

        {cart.map((item, index) => (
          <div
            key={item.product.id}
            style={styles.item(index === selectedIndex)}
          >
            {index === selectedIndex && (
              <span style={styles.selector}>▶</span>
            )}
            <div style={styles.itemInfo}>
              <h3 style={{ margin: 0 }}>{item.product.name}</h3>
              <p style={{ margin: 0, color: '#aaa', fontSize: '0.85rem' }}>₹{item.product.price} each</p>
            </div>
            <div style={styles.qtyControls}>
              <button
                style={styles.qtyBtn}
                onClick={() => updateQuantity(item.product.id, item.quantity - 1)}
              >-</button>
              <span style={styles.qtyNum}>{item.quantity}</span>
              <button
                style={styles.qtyBtn}
                onClick={() => updateQuantity(item.product.id, item.quantity + 1)}
              >+</button>
            </div>
            <button
              style={styles.removeBtn}
              onClick={() => removeFromCart(item.product.id)}
            >Remove</button>
          </div>
        ))}

        <div style={styles.total}>Total: ₹{getTotal()}</div>

        <button style={styles.checkoutBtn} onClick={() => navigate('/transaction')}>Checkout</button>
        <button style={styles.clearBtn} onClick={clearCart}>Clear Cart</button>
        <button style={styles.backBtn} onClick={() => navigate(-1)}>Back</button>

        {/* Gesture Guide */}
        <div style={styles.gestureGuide}>
          {gestureMode === 'navigate' ? (
            <>
              <div>☝️ Point → Next Item &nbsp;|&nbsp; ✊ Fist → Prev Item</div>
              <div>✌️ Peace → Checkout &nbsp;|&nbsp; ✋ Open → Adjust Qty</div>
            </>
          ) : (
            <>
              <div>☝️ Point → +1 Qty &nbsp;|&nbsp; ✊ Fist → -1 Qty</div>
              <div>✌️ Peace → Remove Item &nbsp;|&nbsp; ✋ Open → Back to Nav</div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

const styles = {
  container: {
    minHeight: '100vh',
    background: 'linear-gradient(135deg, #1a1a2e, #16213e, #0f3460)',
    display: 'flex', alignItems: 'center', justifyContent: 'center'
  },
  card: {
    background: 'rgba(255,255,255,0.08)',
    borderRadius: '20px', padding: '40px',
    color: '#fff', border: '1px solid rgba(255,255,255,0.1)',
    minWidth: '420px', maxWidth: '600px', width: '100%'
  },
  emoji: { fontSize: '4rem', marginBottom: '16px', textAlign: 'center' },
  title: { textAlign: 'center', marginBottom: '16px' },
  modeBadge: (mode) => ({
    textAlign: 'center',
    padding: '6px 16px',
    borderRadius: '20px',
    marginBottom: '12px',
    fontSize: '0.85rem',
    fontWeight: 'bold',
    background: mode === 'navigate' ? 'rgba(78,204,163,0.2)' : 'rgba(233,69,96,0.2)',
    color: mode === 'navigate' ? '#4ecca3' : '#e94560',
    border: `1px solid ${mode === 'navigate' ? '#4ecca3' : '#e94560'}`,
  }),
  flashBanner: {
    background: 'rgba(78,204,163,0.15)',
    border: '1px solid #4ecca3',
    color: '#4ecca3',
    borderRadius: '8px',
    padding: '8px',
    textAlign: 'center',
    marginBottom: '12px',
    fontSize: '0.9rem',
  },
  item: (selected) => ({
    display: 'flex', justifyContent: 'space-between',
    alignItems: 'center', marginBottom: '12px',
    padding: '12px',
    background: selected ? 'rgba(78,204,163,0.15)' : 'rgba(255,255,255,0.05)',
    borderRadius: '8px',
    border: selected ? '1px solid #4ecca3' : '1px solid transparent',
    transition: 'all 0.2s',
    position: 'relative',
  }),
  selector: {
    color: '#4ecca3', marginRight: '8px', fontSize: '0.85rem'
  },
  itemInfo: { flex: 1 },
  qtyControls: { display: 'flex', alignItems: 'center', gap: '8px' },
  qtyBtn: {
    background: 'rgba(255,255,255,0.1)', color: '#fff',
    border: '1px solid rgba(255,255,255,0.2)',
    width: '28px', height: '28px', borderRadius: '4px',
    cursor: 'pointer', fontSize: '1rem'
  },
  qtyNum: { minWidth: '20px', textAlign: 'center' },
  removeBtn: {
    background: '#e94560', color: '#fff', border: 'none',
    padding: '6px 12px', borderRadius: '4px', cursor: 'pointer',
    marginLeft: '8px', fontSize: '0.8rem'
  },
  total: {
    fontSize: '1.5rem', fontWeight: 'bold',
    textAlign: 'center', margin: '20px 0', color: '#4ecca3'
  },
  checkoutBtn: {
    background: 'linear-gradient(90deg, #e94560, #0f3460)',
    color: '#fff', border: 'none', padding: '14px 36px',
    borderRadius: '50px', fontSize: '1rem',
    width: '100%', marginBottom: '10px', cursor: 'pointer'
  },
  clearBtn: {
    background: 'transparent', color: '#aaa',
    border: '1px solid #aaa', padding: '10px 24px',
    borderRadius: '50px', cursor: 'pointer',
    width: '100%', marginBottom: '10px'
  },
  backBtn: {
    background: 'transparent', color: '#aaa',
    border: '1px solid #aaa', padding: '10px 24px',
    borderRadius: '50px', cursor: 'pointer',
    width: '100%', marginBottom: '16px'
  },
  btn: {
    background: '#e94560', color: '#fff', border: 'none',
    padding: '14px 36px', borderRadius: '50px', cursor: 'pointer'
  },
  gestureGuide: {
    color: '#4ecca3', fontSize: '0.78rem',
    textAlign: 'center', lineHeight: '1.8',
    borderTop: '1px solid rgba(255,255,255,0.1)',
    paddingTop: '12px'
  },
};

export default Cart;