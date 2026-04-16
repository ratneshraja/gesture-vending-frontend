import React, { useEffect, useState, useRef } from 'react';
import { useNavigate, useParams, useLocation } from 'react-router-dom';
import { getProductsByCategory } from '../api/api';
import { useGesture } from '../contexts/GestureContext';
import { SkeletonCard } from '../components/Skeleton';

function Products() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedIndex, setSelectedIndex] = useState(0);
  const { categoryId } = useParams();
  const { state } = useLocation();
  const navigate = useNavigate();
  const { registerGestureHandler, unregisterGestureHandler } = useGesture();
  const productsRef = useRef([]);

  const fetchProducts = () => {
    setLoading(true);
    setError(null);
    getProductsByCategory(categoryId)
      .then(res => setProducts(res.data))
      .catch(() => setError('Failed to load products. Please try again.'))
      .finally(() => setLoading(false));
  };

  useEffect(() => { fetchProducts(); }, [categoryId]);

  useEffect(() => {
    productsRef.current = products;
    setSelectedIndex(0);
  }, [products]);

  useEffect(() => {
    const handleGesture = (gesture) => {
      const prods = productsRef.current;
      if (gesture === 'POINT') {
        setSelectedIndex(i => (i + 1) % prods.length);
      } else if (gesture === 'PEACE' || gesture === 'FIST') {
        if (prods[selectedIndex] && prods[selectedIndex].stock > 0) {
          navigate(`/item/${prods[selectedIndex].id}`);
        }
      } else if (gesture === 'OPEN') {
        navigate('/categories');
      }
    };

    registerGestureHandler(handleGesture);
    return () => unregisterGestureHandler();
  }, [selectedIndex, navigate, registerGestureHandler, unregisterGestureHandler]);

  return (
    <div style={styles.container}>
      <h1 style={styles.title}>{state?.categoryName || 'Products'}</h1>

      {error && (
        <div style={styles.errorBox}>
          <div>⚠️ {error}</div>
          <button style={styles.retryBtn} onClick={fetchProducts}>↺ Retry</button>
        </div>
      )}

      <div style={styles.grid}>
        {loading
          ? Array(3).fill(0).map((_, i) => <SkeletonCard key={i} />)
          : products.map((p, idx) => (
            <div key={p.id} style={{
              ...styles.card,
              opacity: p.stock === 0 ? 0.6 : 1,
              cursor: p.stock === 0 ? 'not-allowed' : 'pointer',
              border: idx === selectedIndex ? '2px solid #00ff88' : '1px solid rgba(255,255,255,0.1)',
              boxShadow: idx === selectedIndex ? '0 0 16px rgba(0,255,136,0.3)' : 'none',
              transform: idx === selectedIndex ? 'scale(1.05)' : 'scale(1)',
            }}
              onClick={() => p.stock > 0 && navigate(`/item/${p.id}`)}>

              {idx === selectedIndex && p.stock > 0 && (
                <div style={styles.selectedBadge}>✓ Selected</div>
              )}
              {p.stock === 0 && (
                <div style={styles.outOfStockBadge}>Out of Stock</div>
              )}
              {p.stock > 0 && p.stock <= 3 && (
                <div style={styles.lowStockBadge}>Only {p.stock} left!</div>
              )}

              <div style={styles.price}>₹{p.price}</div>
              <div style={styles.name}>{p.name}</div>
              <div style={styles.stock}>
                {p.stock === 0 ? '❌ Unavailable' : `Stock: ${p.stock}`}
              </div>

              {p.stock > 0 && (
                <button style={styles.btn}>Select →</button>
              )}
            </div>
          ))
        }
      </div>
      <button style={styles.back} onClick={() => navigate('/categories')}>← Back</button>
    </div>
  );
}

const styles = {
  container: {
    minHeight: '100vh',
    background: 'linear-gradient(135deg, #1a1a2e, #16213e, #0f3460)',
    padding: '40px', color: '#fff',
  },
  title: { textAlign: 'center', fontSize: '2rem', marginBottom: '40px' },
  grid: {
    display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)',
    gap: '20px', maxWidth: '800px', margin: '0 auto'
  },
  card: {
    background: 'rgba(255,255,255,0.08)', borderRadius: '16px',
    padding: '24px', textAlign: 'center',
    border: '1px solid rgba(255,255,255,0.1)', position: 'relative',
  },
  outOfStockBadge: {
    position: 'absolute', top: '10px', right: '10px',
    background: '#e94560', color: '#fff', fontSize: '0.65rem',
    padding: '3px 8px', borderRadius: '20px', fontWeight: 'bold'
  },
  lowStockBadge: {
    position: 'absolute', top: '10px', right: '10px',
    background: '#f7b731', color: '#1a1a2e', fontSize: '0.65rem',
    padding: '3px 8px', borderRadius: '20px', fontWeight: 'bold'
  },
  price: { fontSize: '1.5rem', fontWeight: 'bold', color: '#e94560' },
  name: { fontSize: '1rem', margin: '8px 0' },
  stock: { fontSize: '0.8rem', color: '#aaa', marginBottom: '16px' },
  btn: {
    background: '#e94560', color: '#fff', border: 'none',
    padding: '8px 20px', borderRadius: '20px', cursor: 'pointer'
  },
  errorBox: {
    background: 'rgba(233,69,96,0.15)', border: '1px solid #e94560',
    borderRadius: '12px', padding: '16px', textAlign: 'center',
    marginBottom: '24px', maxWidth: '800px', margin: '0 auto 24px',
  },
  retryBtn: {
    marginTop: '10px', background: '#e94560', color: '#fff',
    border: 'none', padding: '8px 20px', borderRadius: '20px',
    cursor: 'pointer', fontSize: '0.9rem'
  },
  back: {
    display: 'block', margin: '40px auto 0', background: 'transparent',
    color: '#aaa', border: '1px solid #aaa', padding: '10px 24px',
    borderRadius: '50px', cursor: 'pointer', fontSize: '1rem'
  },
  selectedBadge: {
    position: 'absolute', top: '10px', left: '10px',
    background: '#00ff88', color: '#000', fontSize: '0.65rem',
    padding: '3px 8px', borderRadius: '20px', fontWeight: 'bold'
  }
};

export default Products;