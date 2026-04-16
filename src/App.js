import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Home from './pages/Home';
import Categories from './pages/Categories';
import Products from './pages/Products';
import ItemDetail from './pages/ItemDetail';
import Cart from './pages/Cart';
import Transaction from './pages/Transaction';
import AdminLogin from './pages/admin/AdminLogin';
import AdminDashboard from './pages/admin/AdminDashboard';
import ProtectedRoute from './pages/admin/ProtectedRoute';
import { AuthProvider } from './contexts/AuthContext';
import { GestureProvider } from './contexts/GestureContext';
import { CartProvider } from './contexts/CartContext';
import GestureController from './GestureController';

function App() {
  React.useEffect(() => {
    if (
      window.location.protocol === 'http:' &&
      window.location.hostname !== 'localhost' &&
      window.location.hostname !== '127.0.0.1'
    ) {
      window.location.href = window.location.href.replace('http:', 'https:');
    }
  }, []);

  return (
    <AuthProvider>
      <CartProvider>
        <GestureProvider>
          <Router>
            <Routes>
              {/* Customer Routes - no auth needed */}
              <Route path="/" element={<Home />} />
              <Route path="/categories" element={<Categories />} />
              <Route path="/products/:categoryId" element={<Products />} />
              <Route path="/item/:productId" element={<ItemDetail />} />
              <Route path="/cart" element={<Cart />} />
              <Route path="/transaction" element={<Transaction />} />

              {/* Admin Routes */}
              <Route path="/admin/login" element={<AdminLogin />} />
              <Route
                path="/admin"
                element={
                  // ✅ Accept both 'admin' and 'ROLE_ADMIN' since backend may return either
                  <ProtectedRoute roles={['admin', 'ROLE_ADMIN']}>
                    <AdminDashboard />
                  </ProtectedRoute>
                }
              />
            </Routes>
            {/* Global Gesture Detection - Available on all pages */}
            <GestureController />
          </Router>
        </GestureProvider>
      </CartProvider>
    </AuthProvider>
  );
}

export default App;