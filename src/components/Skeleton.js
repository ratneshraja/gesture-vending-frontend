import React from 'react';

export const SkeletonCard = () => (
  <div style={styles.card}>
    <div style={{...styles.pulse, height: '60px', borderRadius: '8px', marginBottom: '12px'}} />
    <div style={{...styles.pulse, height: '20px', width: '70%', marginBottom: '8px'}} />
    <div style={{...styles.pulse, height: '16px', width: '40%'}} />
  </div>
);

export const SkeletonDetail = () => (
  <div style={styles.detailCard}>
    <div style={{...styles.pulse, height: '80px', width: '80px', borderRadius: '50%', margin: '0 auto 16px'}} />
    <div style={{...styles.pulse, height: '28px', width: '60%', margin: '0 auto 12px'}} />
    <div style={{...styles.pulse, height: '20px', width: '40%', margin: '0 auto 8px'}} />
    <div style={{...styles.pulse, height: '36px', width: '30%', margin: '0 auto 24px'}} />
    <div style={{...styles.pulse, height: '48px', borderRadius: '50px', marginBottom: '12px'}} />
    <div style={{...styles.pulse, height: '48px', borderRadius: '50px'}} />
  </div>
);

const styles = {
  card: {
    background: 'rgba(255,255,255,0.05)',
    borderRadius: '16px',
    padding: '24px',
    border: '1px solid rgba(255,255,255,0.08)',
  },
  detailCard: {
    background: 'rgba(255,255,255,0.05)',
    borderRadius: '20px',
    padding: '50px',
    width: '340px',
    border: '1px solid rgba(255,255,255,0.08)',
  },
  pulse: {
    background: 'linear-gradient(90deg, rgba(255,255,255,0.05) 25%, rgba(255,255,255,0.12) 50%, rgba(255,255,255,0.05) 75%)',
    backgroundSize: '200% 100%',
    animation: 'shimmer 1.5s infinite',
    borderRadius: '6px',
  }
};

// Add shimmer animation to index.css
export const skeletonCSS = `
@keyframes shimmer {
  0% { background-position: 200% 0; }
  100% { background-position: -200% 0; }
}
`;