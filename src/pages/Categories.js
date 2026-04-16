import React, { useEffect, useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { getCategories } from '../api/api';
import { useGesture } from '../contexts/GestureContext';
import { SkeletonCard } from '../components/Skeleton';

function Categories() {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedIndex, setSelectedIndex] = useState(0);
  const navigate = useNavigate();
  const { registerGestureHandler, unregisterGestureHandler } = useGesture();
  const categoriesRef = useRef([]);

  const fetchCategories = () => {
    setLoading(true);
    setError(null);
    getCategories()
      .then(res => setCategories(res.data))
      .catch(() => setError('Failed to load categories. Is the server running?'))
      .finally(() => setLoading(false));
  };

  useEffect(() => { fetchCategories(); }, []);

  useEffect(() => {
    categoriesRef.current = categories;
  }, [categories]);

  useEffect(() => {
    const handleGesture = (gesture) => {
      const cats = categoriesRef.current;
      if (gesture === 'POINT') {
        setSelectedIndex(i => (i + 1) % cats.length);
      } else if (gesture === 'PEACE') {
        if (cats[selectedIndex]) {
          navigate(`/products/${cats[selectedIndex].id}`, { state: { categoryName: cats[selectedIndex].name } });
        }
      } else if (gesture === 'OPEN') {
        navigate('/');
      }
    };

    registerGestureHandler(handleGesture);
    return () => unregisterGestureHandler();
  }, [selectedIndex, navigate, registerGestureHandler, unregisterGestureHandler]);

  const emojis = { Snacks: '🍿', Cookies: '🍪', Drinks: '🥤', Nuts: '🥜' };

  return (
    <div style={styles.container}>
      <h1 style={styles.title}>Select Category</h1>

      {error && (
        <div style={styles.errorBox}>
          <div>⚠️ {error}</div>
          <button style={styles.retryBtn} onClick={fetchCategories}>↺ Retry</button>
        </div>
      )}

      <div style={styles.grid}>
        {loading
          ? Array(4).fill(0).map((_, i) => <SkeletonCard key={i} />)
          : categories.map((cat, idx) => (
            <div key={cat.id} style={{
              ...styles.card,
              border: idx === selectedIndex ? '2px solid #00ff88' : '1px solid rgba(255,255,255,0.1)',
              boxShadow: idx === selectedIndex ? '0 0 16px rgba(0,255,136,0.3)' : 'none',
              transform: idx === selectedIndex ? 'scale(1.05)' : 'scale(1)',
            }}
              onClick={() => navigate(`/products/${cat.id}`, { state: { categoryName: cat.name } })}>
              <div style={styles.emoji}>{emojis[cat.name] || '🛒'}</div>
              <div style={styles.name}>{cat.name}</div>
              <div style={styles.count}>
                {cat.products?.length === 1 ? '1 item' : `${cat.products?.length || 0} items`}
              </div>
              {idx === selectedIndex && <div style={styles.selectedBadge}>✓ Selected</div>}
            </div>
          ))
        }
      </div>
      <button style={styles.back} onClick={() => navigate('/')}>← Back</button>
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
    display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)',
    gap: '20px', maxWidth: '600px', margin: '0 auto'
  },
  card: {
    background: 'rgba(255,255,255,0.08)', borderRadius: '16px',
    padding: '40px 20px', textAlign: 'center', cursor: 'pointer',
    border: '1px solid rgba(255,255,255,0.1)', transition: 'transform 0.2s',
  },
  emoji: { fontSize: '3rem', marginBottom: '12px' },
  name: { fontSize: '1.2rem', fontWeight: 'bold' },
  count: { fontSize: '0.85rem', color: '#aaa', marginTop: '6px' },
  errorBox: {
    background: 'rgba(233,69,96,0.15)', border: '1px solid #e94560',
    borderRadius: '12px', padding: '16px', textAlign: 'center',
    marginBottom: '24px', maxWidth: '600px', margin: '0 auto 24px',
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
    marginTop: '12px', background: '#00ff88', color: '#000',
    padding: '4px 8px', borderRadius: '12px', fontSize: '0.75rem',
    fontWeight: 'bold'
  }
};

export default Categories;