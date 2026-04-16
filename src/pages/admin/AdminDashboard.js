import React, { useEffect, useState, useCallback, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  getOrders, getAllProducts, getCategories,
  restockProduct, createCategory, createProduct,
  updateProductPrice, deleteProduct, deleteCategory,
} from '../../api/api';
import { useAuth } from '../../contexts/AuthContext';
import Toast, { useToast } from '../../components/Toast';

function AdminDashboard() {
  const [orders, setOrders] = useState([]);
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [activeTab, setActiveTab] = useState('overview');
  const [restockAmount, setRestockAmount] = useState({});
  const [priceEdits, setPriceEdits] = useState({});
  const [newCategory, setNewCategory] = useState('');
  const [newProduct, setNewProduct] = useState({ name: '', categoryId: '', price: '', stock: '' });
  const [confirmDelete, setConfirmDelete] = useState(null);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const { token, username, logout } = useAuth();
  const { toast, showToast, clearToast } = useToast();

  // ✅ Use a ref for showToast so it never causes useCallback to recreate
  const showToastRef = useRef(showToast);
  useEffect(() => { showToastRef.current = showToast; }, [showToast]);

  // ✅ fetchData has NO external dependencies that change — safe to run once on mount
  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const [ordersRes, productsRes, categoriesRes] = await Promise.all([
        getOrders(), getAllProducts(), getCategories(),
      ]);
      setOrders(ordersRes.data);
      setProducts(productsRes.data);
      setCategories(categoriesRes.data);
    } catch (err) {
      showToastRef.current(err.message || 'Unable to fetch admin data.', 'error');
    } finally {
      setLoading(false);
    }
  }, []); // ✅ Empty deps — fetchData never changes, no infinite loop

  // ✅ Only runs once when token is available
  useEffect(() => {
    if (token) fetchData();
  }, [token, fetchData]);

  const handleLogout = () => {
    logout();
    navigate('/', { replace: true });
  };

  const handleRestock = async (productId, productName) => {
    const amount = restockAmount[productId];
    if (!amount || amount <= 0) { showToast('Please enter a valid restock amount', 'warning'); return; }
    try {
      await restockProduct(productId, parseInt(amount));
      showToast(`${productName} restocked by ${amount} units!`, 'success');
      setRestockAmount(prev => ({ ...prev, [productId]: '' }));
      fetchData();
    } catch (err) {
      showToast('Restock failed', 'error');
    }
  };

  const handlePriceSave = async (productId) => {
    const price = priceEdits[productId];
    if (!price || price <= 0) { showToast('Please enter a valid price', 'warning'); return; }
    try {
      await updateProductPrice(productId, parseFloat(price));
      showToast('Product price updated', 'success');
      setPriceEdits(prev => { const n = { ...prev }; delete n[productId]; return n; });
      fetchData();
    } catch (err) {
      showToast(`Price update failed: ${err.message}`, 'error');
    }
  };

  const handleCreateCategory = async () => {
    if (!newCategory.trim()) { showToast('Please enter a category name', 'warning'); return; }
    try {
      await createCategory(newCategory.trim());
      showToast(`Category "${newCategory.trim()}" created`, 'success');
      setNewCategory('');
      fetchData();
    } catch (err) {
      showToast(`Failed to create category: ${err.message}`, 'error');
    }
  };

  const handleCreateProduct = async () => {
    const { name, categoryId, price, stock } = newProduct;
    if (!name.trim() || !categoryId || !price || !stock) {
      showToast('Please fill all product fields', 'warning'); return;
    }
    try {
      await createProduct({
        name: name.trim(), categoryId,
        price: parseFloat(price), stock: parseInt(stock, 10),
      });
      showToast(`Product "${name.trim()}" added`, 'success');
      setNewProduct({ name: '', categoryId: '', price: '', stock: '' });
      fetchData();
    } catch (err) {
      showToast(`Failed to add product: ${err.message}`, 'error');
    }
  };

  const handleDeleteProduct = async (productId, productName) => {
    try {
      await deleteProduct(productId);
      showToast(`Product "${productName}" deleted`, 'success');
      setConfirmDelete(null);
      fetchData();
    } catch (err) {
      showToast(`Failed to delete product: ${err.message}`, 'error');
      setConfirmDelete(null);
    }
  };

  const handleDeleteCategory = async (categoryId, categoryName) => {
    try {
      await deleteCategory(categoryId);
      showToast(`Category "${categoryName}" deleted`, 'success');
      setConfirmDelete(null);
      fetchData();
    } catch (err) {
      showToast(`Failed to delete category: ${err.message}`, 'error');
      setConfirmDelete(null);
    }
  };

  const totalRevenue = orders.reduce((sum, o) => sum + (o.totalPrice || 0), 0);
  const totalOrders = orders.length;
  const lowStockProducts = products.filter(p => p.stock <= 5);

  return (
    <div className="admin-page">

      <Toast message={toast.message} type={toast.type} onClose={clearToast} />

      {confirmDelete && (
        <div style={modalStyles.overlay}>
          <div style={modalStyles.box}>
            <div style={modalStyles.icon}>🗑️</div>
            <h3 style={modalStyles.title}>Confirm Delete</h3>
            <p style={modalStyles.text}>
              Are you sure you want to delete <strong>"{confirmDelete.name}"</strong>?
              {confirmDelete.type === 'category' && (
                <span style={modalStyles.warning}><br />⚠️ This may also delete all products in this category!</span>
              )}
            </p>
            <div style={modalStyles.buttons}>
              <button type="button" style={modalStyles.cancelBtn} onClick={() => setConfirmDelete(null)}>
                Cancel
              </button>
              <button
                type="button"
                style={modalStyles.deleteBtn}
                onClick={() =>
                  confirmDelete.type === 'product'
                    ? handleDeleteProduct(confirmDelete.id, confirmDelete.name)
                    : handleDeleteCategory(confirmDelete.id, confirmDelete.name)
                }
              >
                Yes, Delete
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="admin-header">
        <div className="admin-header-left">
          <span className="admin-logo">🤖 Admin Dashboard</span>
          <span className="admin-welcome">Welcome, {username}</span>
        </div>
        <button type="button" className="button button-secondary admin-logout-btn" onClick={handleLogout}>
          Logout →
        </button>
      </div>

      <div className="admin-tabs">
        {['overview', 'products', 'orders'].map((tab) => (
          <button
            type="button"
            key={tab}
            className={`admin-tab ${activeTab === tab ? 'admin-tab-active' : ''}`}
            onClick={() => setActiveTab(tab)}
          >
            {tab === 'overview' ? '📊 Overview' : tab === 'products' ? '📦 Products' : '🧾 Orders'}
          </button>
        ))}
      </div>

      {loading && (
        <div style={loadingStyles.wrapper}>
          <div style={loadingStyles.spinner} />
          <span style={loadingStyles.text}>Loading...</span>
        </div>
      )}

      {!loading && activeTab === 'overview' && (
        <>
          <div className="admin-stats-grid">
            <div className="admin-stat-card">
              <div className="admin-stat-number">{totalOrders}</div>
              <div className="admin-stat-label">Total Orders</div>
            </div>
            <div className="admin-stat-card">
              <div className="admin-stat-number">₹{totalRevenue.toFixed(0)}</div>
              <div className="admin-stat-label">Total Revenue</div>
            </div>
            <div className="admin-stat-card">
              <div className="admin-stat-number">{products.length}</div>
              <div className="admin-stat-label">Products</div>
            </div>
            <div className={`admin-stat-card ${lowStockProducts.length > 0 ? 'admin-stat-card-alert' : 'admin-stat-card-ok'}`}>
              <div className={`admin-stat-number ${lowStockProducts.length > 0 ? 'admin-text-alert' : 'admin-text-accent'}`}>
                {lowStockProducts.length}
              </div>
              <div className="admin-stat-label">Low Stock Alerts</div>
            </div>
          </div>

          {lowStockProducts.length > 0 && (
            <div className="admin-alert-box">
              <h3 className="admin-section-title admin-alert-title">⚠️ Low Stock Alert</h3>
              {lowStockProducts.map((p) => (
                <div key={p.id} className="admin-alert-item">
                  {p.name} — only <strong>{p.stock}</strong> left!
                </div>
              ))}
            </div>
          )}

          <div className="admin-table-container">
            <h3 className="admin-section-title">🕐 Recent Orders</h3>
            {orders.length === 0 ? (
              <div style={emptyState.box}>No orders yet.</div>
            ) : (
              orders.slice(0, 5).map((order) => (
                <div key={order.id} className="admin-order-row">
                  <span>#{order.id} — {order.productName ?? '—'}</span>
                  <span className="admin-text-accent">₹{order.totalPrice ?? 0}</span>
                  <span className="admin-status-badge">{order.status ?? 'Unknown'}</span>
                </div>
              ))
            )}
          </div>
        </>
      )}

      {!loading && activeTab === 'products' && (
        <div className="admin-table-container">
          <h3 className="admin-section-title">📦 Product Inventory</h3>
          <div className="admin-form-grid">
            <div className="admin-card admin-form-card">
              <h4 className="admin-form-title">Add Category</h4>
              <input
                className="input-field"
                type="text"
                placeholder="New category name"
                value={newCategory}
                onChange={(e) => setNewCategory(e.target.value)}
              />
              <button type="button" className="button button-primary admin-form-button" onClick={handleCreateCategory}>
                Create Category
              </button>
              <h4 className="admin-form-title" style={{ marginTop: '16px' }}>Existing Categories</h4>
              {categories.length === 0 ? (
                <div style={emptyState.small}>No categories yet.</div>
              ) : (
                categories.map((cat) => (
                  <div key={cat.id} style={inlineStyles.categoryRow}>
                    <span style={inlineStyles.categoryName}>{cat.name}</span>
                    <button
                      type="button"
                      style={inlineStyles.deleteBtn}
                      onClick={() => setConfirmDelete({ type: 'category', id: cat.id, name: cat.name })}
                    >
                      🗑️ Delete
                    </button>
                  </div>
                ))
              )}
            </div>

            <div className="admin-card admin-form-card">
              <h4 className="admin-form-title">Add Product</h4>
              <input
                className="input-field"
                type="text"
                placeholder="Product name"
                value={newProduct.name}
                onChange={(e) => setNewProduct((prev) => ({ ...prev, name: e.target.value }))}
              />
              <select
                className="input-field"
                value={newProduct.categoryId}
                onChange={(e) => setNewProduct((prev) => ({ ...prev, categoryId: e.target.value }))}
              >
                <option value="">Select category</option>
                {categories.map((cat) => (
                  <option key={cat.id} value={cat.id}>{cat.name}</option>
                ))}
              </select>
              <input
                className="input-field"
                type="number"
                placeholder="Price"
                min="0"
                step="0.01"
                value={newProduct.price}
                onChange={(e) => setNewProduct((prev) => ({ ...prev, price: e.target.value }))}
              />
              <input
                className="input-field"
                type="number"
                placeholder="Stock"
                min="0"
                value={newProduct.stock}
                onChange={(e) => setNewProduct((prev) => ({ ...prev, stock: e.target.value }))}
              />
              <button type="button" className="button button-primary admin-form-button" onClick={handleCreateProduct}>
                Add Product
              </button>
            </div>
          </div>

          <table className="admin-table">
            <thead>
              <tr>
                <th className="admin-th">ID</th>
                <th className="admin-th">Name</th>
                <th className="admin-th">Category</th>
                <th className="admin-th">Price</th>
                <th className="admin-th">Stock</th>
                <th className="admin-th">Restock</th>
                <th className="admin-th">Delete</th>
              </tr>
            </thead>
            <tbody>
              {products.length === 0 ? (
                <tr>
                  <td colSpan={7} style={emptyState.cell}>No products found.</td>
                </tr>
              ) : (
                products.map((p) => (
                  <tr key={p.id} className="admin-tbody-row">
                    <td className="admin-td">{p.id}</td>
                    <td className="admin-td">{p.name}</td>
                    <td className="admin-td">{p.categoryName ?? '—'}</td>
                    <td className="admin-td">
                      <div className="admin-price-row">
                        <input
                          className="input-field admin-price-input"
                          type="number"
                          min="0"
                          step="0.01"
                          value={priceEdits[p.id] ?? p.price}
                          onChange={(e) => setPriceEdits((prev) => ({ ...prev, [p.id]: e.target.value }))}
                        />
                        <button type="button" className="button button-secondary admin-price-btn" onClick={() => handlePriceSave(p.id)}>
                          Save
                        </button>
                      </div>
                    </td>
                    <td className={`admin-td ${p.stock <= 5 ? 'admin-stock-low' : 'admin-stock-ok'}`}>{p.stock}</td>
                    <td className="admin-td">
                      <div className="admin-restock-row">
                        <input
                          className="input-field admin-restock-input"
                          type="number"
                          placeholder="Qty"
                          min="1"
                          value={restockAmount[p.id] || ''}
                          onChange={(e) => setRestockAmount((prev) => ({ ...prev, [p.id]: e.target.value }))}
                        />
                        <button type="button" className="button button-primary admin-restock-btn" onClick={() => handleRestock(p.id, p.name)}>
                          + Add
                        </button>
                      </div>
                    </td>
                    <td className="admin-td">
                      <button
                        type="button"
                        style={inlineStyles.deleteBtn}
                        onClick={() => setConfirmDelete({ type: 'product', id: p.id, name: p.name })}
                      >
                        🗑️ Delete
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      )}

      {!loading && activeTab === 'orders' && (
        <div className="admin-table-container">
          <h3 className="admin-section-title">🧾 All Orders</h3>
          <table className="admin-table">
            <thead>
              <tr>
                <th className="admin-th">Order ID</th>
                <th className="admin-th">Product</th>
                <th className="admin-th">Qty</th>
                <th className="admin-th">Total</th>
                <th className="admin-th">Status</th>
                <th className="admin-th">Time</th>
              </tr>
            </thead>
            <tbody>
              {orders.length === 0 ? (
                <tr>
                  <td colSpan={6} style={emptyState.cell}>No orders yet.</td>
                </tr>
              ) : (
                orders.map((order) => (
                  <tr key={order.id} className="admin-tbody-row">
                    <td className="admin-td">#{order.id}</td>
                    <td className="admin-td">{order.productName ?? '—'}</td>
                    <td className="admin-td">{order.quantity ?? '—'}</td>
                    <td className="admin-td admin-text-success">₹{order.totalPrice ?? 0}</td>
                    <td className="admin-td"><span className="admin-status-badge">{order.status ?? 'Unknown'}</span></td>
                    <td className="admin-td admin-time-cell">
                      {order.createdAt ? new Date(order.createdAt).toLocaleString() : '-'}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

const modalStyles = {
  overlay: {
    position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
    background: 'rgba(0,0,0,0.7)', display: 'flex',
    alignItems: 'center', justifyContent: 'center', zIndex: 9999,
  },
  box: {
    background: '#1a1a2e', border: '1px solid rgba(255,255,255,0.15)',
    borderRadius: '16px', padding: '32px', textAlign: 'center',
    maxWidth: '380px', width: '90%',
  },
  icon: { fontSize: '3rem', marginBottom: '12px' },
  title: { color: '#fff', fontSize: '1.3rem', marginBottom: '12px' },
  text: { color: '#aaa', fontSize: '0.95rem', marginBottom: '24px', lineHeight: '1.6' },
  warning: { color: '#f7b731', fontSize: '0.85rem' },
  buttons: { display: 'flex', gap: '12px', justifyContent: 'center' },
  cancelBtn: {
    background: 'transparent', color: '#aaa', border: '1px solid #aaa',
    padding: '10px 24px', borderRadius: '50px', cursor: 'pointer', fontSize: '0.9rem',
  },
  deleteBtn: {
    background: '#e94560', color: '#fff', border: 'none',
    padding: '10px 24px', borderRadius: '50px', cursor: 'pointer', fontSize: '0.9rem',
  },
};

const inlineStyles = {
  categoryRow: {
    display: 'flex', alignItems: 'center', justifyContent: 'space-between',
    padding: '6px 0', borderBottom: '1px solid rgba(255,255,255,0.05)',
  },
  categoryName: { color: '#fff', fontSize: '0.9rem' },
  deleteBtn: {
    background: 'rgba(233,69,96,0.15)', color: '#e94560', border: '1px solid #e94560',
    padding: '4px 10px', borderRadius: '6px', cursor: 'pointer',
    fontSize: '0.75rem', whiteSpace: 'nowrap',
  },
};

const loadingStyles = {
  wrapper: {
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    gap: '12px', padding: '48px 0',
  },
  spinner: {
    width: '24px', height: '24px',
    border: '3px solid rgba(255,255,255,0.1)',
    borderTopColor: '#e94560',
    borderRadius: '50%',
    animation: 'spin 0.7s linear infinite',
  },
  text: { color: '#aaa', fontSize: '0.9rem' },
};

const emptyState = {
  box: {
    textAlign: 'center', color: '#666', fontSize: '0.9rem',
    padding: '24px', background: 'rgba(255,255,255,0.03)',
    borderRadius: '8px', border: '1px dashed rgba(255,255,255,0.08)',
  },
  small: {
    color: '#666', fontSize: '0.85rem', padding: '10px 0', fontStyle: 'italic',
  },
  cell: {
    textAlign: 'center', color: '#666', fontSize: '0.85rem',
    padding: '24px', fontStyle: 'italic',
  },
};

export default AdminDashboard;