import React, { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { getProductById } from '../api/api';
import { useGesture } from '../contexts/GestureContext';
import { useCart } from '../contexts/CartContext';
import { SkeletonDetail } from '../components/Skeleton';

function ItemDetail() {
  const [product, setProduct] = useState(null);
  const [quantity, setQuantity] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const { productId } = useParams();
  const navigate = useNavigate();
  const { registerGestureHandler, unregisterGestureHandler } = useGesture();
  const { addToCart } = useCart();

  const fetchProduct = () => {
    setLoading(true);
    setError(null);
    getProductById(productId)
      .then(res => setProduct(res.data))
      .catch(() => setError('Failed to load product. Please try again.'))
      .finally(() => setLoading(false));
  };

  useEffect(() => { fetchProduct(); }, [productId]);

  useEffect(() => {
    const handleGesture = (gesture) => {
      if (!product || product.stock === 0) return;
      if (gesture === 'PEACE' || gesture === 'FIST') {
        addToCart(product, quantity);
        navigate('/cart');
      }
      if (gesture === 'OPEN') navigate(-1);
    };

    registerGestureHandler(handleGesture);
    return () => unregisterGestureHandler();
  }, [product, quantity, navigate, registerGestureHandler, unregisterGestureHandler, addToCart]);

  const isOutOfStock = product?.stock === 0;

  return (
    <div style={styles.container}>
      <div style={styles.card}>
        {loading ? (
          <SkeletonDetail />
        ) : error ? (
          <div style={styles.errorBox}>
            <div style={{ fontSize: '2rem' }}>⚠️</div>
            <p>{error}</p>
            <button style={styles.retryBtn} onClick={fetchProduct}>↺ Retry</button>
          </div>
        ) : (
          <>
            <div style={styles.emoji}>🛍️</div>
            <h2 style={styles.name}>{product.name}</h2>
            <p style={styles.category}>{product.categoryName}</p>
            <p style={styles.price}>₹{product.price}</p>

            {isOutOfStock ? (
              <div style={styles.outOfStockBanner}>
                ❌ Out of Stock — Cannot be ordered
              </div>
            ) : (
              <p style={styles.stock}>In stock: {product.stock}</p>
            )}

            {!isOutOfStock && (
              <div style={styles.qtyRow}>
                <button style={styles.qtyBtn}
                  onClick={() => setQuantity(q => Math.max(1, q - 1))}>−</button>
                <span style={styles.qty}>{quantity}</span>
                <button style={styles.qtyBtn}
                  onClick={() => setQuantity(q => Math.min(product.stock, q + 1))}>+</button>
              </div>
            )}

            {!isOutOfStock && (
              <p style={styles.total}>Total: ₹{Number(product.price) * quantity}</p>
            )}

            <button
              style={{
                ...styles.orderBtn,
                opacity: isOutOfStock ? 0.4 : 1,
                cursor: isOutOfStock ? 'not-allowed' : 'pointer'
              }}
              disabled={isOutOfStock}
              onClick={() => !isOutOfStock && (addToCart(product, quantity), navigate('/cart'))}>
              {isOutOfStock ? 'Out of Stock' : 'Add to Cart →'}
            </button>

            <button style={styles.back} onClick={() => navigate(-1)}>← Back</button>

            {!isOutOfStock && (
              <p style={styles.gestureHint}>
                ✌️ Peace to add to cart • ✋ Open to go back
              </p>
            )}
          </>
        )}
      </div>
    </div>
  );
}

const styles = {
  container: {
    minHeight: '100vh',
    background: 'linear-gradient(135deg, #1a1a2e, #16213e, #0f3460)',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
  },
  card: {
    background: 'rgba(255,255,255,0.08)', borderRadius: '20px',
    padding: '50px', textAlign: 'center', color: '#fff',
    border: '1px solid rgba(255,255,255,0.1)', minWidth: '340px',
  },
  emoji: { fontSize: '4rem', marginBottom: '16px' },
  name: { fontSize: '1.8rem', marginBottom: '8px' },
  category: { color: '#aaa', marginBottom: '16px' },
  price: { fontSize: '2rem', color: '#e94560', fontWeight: 'bold' },
  stock: { color: '#aaa', marginBottom: '24px' },
  outOfStockBanner: {
    background: 'rgba(233,69,96,0.2)', border: '1px solid #e94560',
    borderRadius: '8px', padding: '12px', color: '#e94560',
    marginBottom: '24px', fontSize: '0.9rem'
  },
  qtyRow: {
    display: 'flex', alignItems: 'center',
    justifyContent: 'center', gap: '20px', marginBottom: '16px'
  },
  qtyBtn: {
    background: '#e94560', color: '#fff', border: 'none',
    width: '36px', height: '36px', borderRadius: '50%',
    fontSize: '1.2rem', cursor: 'pointer'
  },
  qty: { fontSize: '1.5rem', fontWeight: 'bold' },
  total: { fontSize: '1.2rem', marginBottom: '24px', color: '#4ecca3' },
  orderBtn: {
    background: 'linear-gradient(90deg, #e94560, #0f3460)', color: '#fff',
    border: 'none', padding: '14px 36px', borderRadius: '50px',
    fontSize: '1rem', display: 'block', width: '100%', marginBottom: '12px'
  },
  back: {
    background: 'transparent', color: '#aaa', border: '1px solid #aaa',
    padding: '10px 24px', borderRadius: '50px', cursor: 'pointer',
    fontSize: '1rem', width: '100%', marginBottom: '12px'
  },
  gestureHint: { color: '#4ecca3', fontSize: '0.8rem', marginTop: '8px' },
  errorBox: {
    color: '#e94560', textAlign: 'center', padding: '20px'
  },
  retryBtn: {
    background: '#e94560', color: '#fff', border: 'none',
    padding: '10px 24px', borderRadius: '20px', cursor: 'pointer',
    fontSize: '0.9rem', marginTop: '12px'
  }
};

export default ItemDetail;