import { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';
import { toyService } from '../services/toyService';
import { apiClient } from '../services/authService';
import './Admin.css';

const formatINR = (val) => {
  if (val === undefined || val === null) return '₹0';
  return '₹' + Number(val).toLocaleString('en-IN');
};

const CATEGORIES = [
  { value: 'BUILDING_BLOCKS', label: 'Building Blocks' },
  { value: 'ACTION_FIGURES', label: 'Action Figures' },
  { value: 'BOARD_GAMES', label: 'Board Games' },
  { value: 'PLUSH', label: 'Plush & Dolls' },
  { value: 'RC_VEHICLES', label: 'RC & Drones' },
  { value: 'EDUCATIONAL', label: 'STEM & Learning' },
];

const AGE_GROUPS = ['0-2 yrs', '3-5 yrs', '6-8 yrs', '9-12 yrs', '12+ yrs'];

const INITIAL_FORM = {
  name: '',
  brand: '',
  category: 'BUILDING_BLOCKS',
  ageGroup: '3-5 yrs',
  material: 'Durable ABS Plastic',
  price: '',
  mrp: '',
  stockQuantity: '50',
  imageUrl: '',
  description: '',
  safetyCertified: true,
  rating: 4.8,
  reviewCount: 50,
};

export default function AdminDashboard() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  // Active Tab: 'inventory' | 'payments'
  const [activeTab, setActiveTab] = useState('inventory');

  // Inventory Data
  const [toys, setToys] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');

  // Payments Data
  const [payments, setPayments] = useState([]);
  const [loadingPayments, setLoadingPayments] = useState(false);

  // Modal States
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingToyId, setEditingToyId] = useState(null);
  const [formData, setFormData] = useState(INITIAL_FORM);
  const [submitting, setSubmitting] = useState(false);

  // Fetch Toys
  const loadToys = async () => {
    try {
      setLoading(true);
      const res = await toyService.getToys();
      if (res.success && Array.isArray(res.data)) {
        setToys(res.data);
      }
    } catch (err) {
      toast.error('Failed to load toys catalog');
    } finally {
      setLoading(false);
    }
  };

  // Fetch Payments
  const loadPayments = async () => {
    try {
      setLoadingPayments(true);
      const res = await apiClient.get('/payments/history');
      if (res.data?.success && Array.isArray(res.data?.data)) {
        setPayments(res.data.data);
      }
    } catch {
      // Demo payments fallback
    } finally {
      setLoadingPayments(false);
    }
  };

  useEffect(() => {
    loadToys();
  }, []);

  useEffect(() => {
    if (activeTab === 'payments') {
      loadPayments();
    }
  }, [activeTab]);

  // Calculated Metrics
  const stats = useMemo(() => {
    const totalCount = toys.length;
    const totalUnits = toys.reduce((sum, t) => sum + (Number(t.stockQuantity) || 0), 0);
    const totalValue = toys.reduce((sum, t) => sum + (Number(t.price) * (Number(t.stockQuantity) || 0)), 0);
    const certifiedCount = toys.filter(t => t.safetyCertified).length;
    return { totalCount, totalUnits, totalValue, certifiedCount };
  }, [toys]);

  // Filtered Toys in Table
  const filteredToys = useMemo(() => {
    return toys.filter((t) => {
      const matchCat = categoryFilter === 'all' || t.category === categoryFilter;
      const q = searchTerm.toLowerCase().trim();
      const matchSearch =
        !q ||
        t.name.toLowerCase().includes(q) ||
        t.brand.toLowerCase().includes(q) ||
        t.category.toLowerCase().includes(q);
      return matchCat && matchSearch;
    });
  }, [toys, categoryFilter, searchTerm]);

  // Open Create Modal
  const handleOpenCreate = () => {
    setEditingToyId(null);
    setFormData(INITIAL_FORM);
    setIsModalOpen(true);
  };

  // Open Edit Modal
  const handleOpenEdit = (toy) => {
    setEditingToyId(toy.id);
    setFormData({
      name: toy.name || '',
      brand: toy.brand || '',
      category: toy.category || 'BUILDING_BLOCKS',
      ageGroup: toy.ageGroup || '3-5 yrs',
      material: toy.material || '',
      price: toy.price || '',
      mrp: toy.mrp || '',
      stockQuantity: toy.stockQuantity || '50',
      imageUrl: toy.imageUrl || '',
      description: toy.description || '',
      safetyCertified: toy.safetyCertified !== false,
      rating: toy.rating || 4.8,
      reviewCount: toy.reviewCount || 50,
    });
    setIsModalOpen(true);
  };

  // Submit Create or Edit
  const handleSubmitForm = async (e) => {
    e.preventDefault();
    if (!formData.name.trim() || !formData.brand.trim() || !formData.price) {
      toast.error('Please fill in required fields (Name, Brand, Price)');
      return;
    }

    setSubmitting(true);
    try {
      const payload = {
        ...formData,
        price: Number(formData.price),
        mrp: formData.mrp ? Number(formData.mrp) : Number(formData.price),
        stockQuantity: Number(formData.stockQuantity) || 0,
        rating: Number(formData.rating) || 4.8,
        reviewCount: Number(formData.reviewCount) || 50,
      };

      if (editingToyId) {
        await toyService.updateToy(editingToyId, payload);
        toast.success(`Updated ${payload.name} successfully!`);
      } else {
        await toyService.createToy(payload);
        toast.success(`Created ${payload.name} successfully!`);
      }

      setIsModalOpen(false);
      loadToys();
    } catch (err) {
      const msg = err?.response?.data?.message || 'Failed to save toy product';
      toast.error(msg);
    } finally {
      setSubmitting(false);
    }
  };

  // Delete Toy
  const handleDeleteToy = async (id, name) => {
    if (!window.confirm(`Are you sure you want to delete "${name}" from the store catalog?`)) {
      return;
    }

    try {
      await toyService.deleteToy(id);
      toast.success(`Deleted "${name}"`);
      setToys(prev => prev.filter(t => t.id !== id));
    } catch (err) {
      const msg = err?.response?.data?.message || 'Failed to delete toy product';
      toast.error(msg);
    }
  };

  const handleLogout = async () => {
    await logout();
    toast.success('Admin signed out');
    navigate('/admin/login');
  };

  return (
    <div className="admin-container">
      {/* ── Top Admin Navbar ── */}
      <header className="admin-header">
        <div className="admin-header-left">
          <div className="admin-logo-badge">🛡️</div>
          <div>
            <h1 className="admin-header-title">PlayWonder Admin Console</h1>
            <span className="admin-header-subtitle">Catalog, Inventory & Transaction Management</span>
          </div>
        </div>

        <div className="admin-header-actions">
          <button
            type="button"
            className="btn-store-preview"
            onClick={() => navigate('/home')}
            title="Open customer storefront in shop view"
          >
            🛒 View Storefront
          </button>

          <div className="admin-user-pill">
            <span className="admin-avatar">👤</span>
            <div className="admin-user-meta">
              <span className="admin-name">{user?.fullName || 'Store Admin'}</span>
              <span className="admin-role-tag">{user?.role || 'ROLE_ADMIN'}</span>
            </div>
          </div>

          <button
            type="button"
            className="btn-admin-logout"
            onClick={handleLogout}
            title="Sign out of Admin Console"
          >
            Logout
          </button>
        </div>
      </header>

      {/* ── Metric KPI Cards ── */}
      <div className="admin-metrics-grid">
        <div className="metric-card">
          <div className="metric-icon-box" style={{ background: '#EFF6FF', color: '#1E3A8A' }}>
            🧸
          </div>
          <div>
            <span className="metric-label">Total Catalog Products</span>
            <h3 className="metric-val">{stats.totalCount} Toys</h3>
            <span className="metric-sub">Across 6 categories</span>
          </div>
        </div>

        <div className="metric-card">
          <div className="metric-icon-box" style={{ background: '#ECFDF5', color: '#047857' }}>
            📦
          </div>
          <div>
            <span className="metric-label">Warehouse Stock Units</span>
            <h3 className="metric-val">{stats.totalUnits.toLocaleString('en-IN')} Units</h3>
            <span className="metric-sub">Active inventory balance</span>
          </div>
        </div>

        <div className="metric-card">
          <div className="metric-icon-box" style={{ background: '#FEF3C7', color: '#B45309' }}>
            💰
          </div>
          <div>
            <span className="metric-label">Retail Inventory Value</span>
            <h3 className="metric-val">{formatINR(stats.totalValue)}</h3>
            <span className="metric-sub">Current catalog valuation</span>
          </div>
        </div>

        <div className="metric-card">
          <div className="metric-icon-box" style={{ background: '#F5F3FF', color: '#6D28D9' }}>
            🛡️
          </div>
          <div>
            <span className="metric-label">BIS Safety Certified</span>
            <h3 className="metric-val">{stats.certifiedCount} / {stats.totalCount}</h3>
            <span className="metric-sub">100% compliance verified</span>
          </div>
        </div>
      </div>

      {/* ── Main Dashboard Body with Tabs ── */}
      <div className="admin-content-card">
        {/* Tab Headers */}
        <div className="admin-tab-bar">
          <button
            className={`admin-tab-btn ${activeTab === 'inventory' ? 'active' : ''}`}
            onClick={() => setActiveTab('inventory')}
          >
            📦 Catalog Inventory ({toys.length})
          </button>
          <button
            className={`admin-tab-btn ${activeTab === 'payments' ? 'active' : ''}`}
            onClick={() => setActiveTab('payments')}
          >
            💳 Demo Payments & Transactions ({payments.length})
          </button>
        </div>

        {/* ── TAB 1: INVENTORY MANAGEMENT ── */}
        {activeTab === 'inventory' && (
          <div>
            {/* Action Bar */}
            <div className="admin-toolbar">
              <div className="admin-toolbar-left">
                <div className="admin-search-wrapper">
                  <span className="search-icon">🔍</span>
                  <input
                    type="text"
                    className="admin-search-input"
                    placeholder="Search by name, brand, or category…"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                  />
                  {searchTerm && (
                    <button
                      className="search-clear-btn"
                      onClick={() => setSearchTerm('')}
                    >
                      ✕
                    </button>
                  )}
                </div>

                <select
                  className="admin-cat-select"
                  value={categoryFilter}
                  onChange={(e) => setCategoryFilter(e.target.value)}
                >
                  <option value="all">All Categories ({toys.length})</option>
                  {CATEGORIES.map(c => (
                    <option key={c.value} value={c.value}>{c.label}</option>
                  ))}
                </select>
              </div>

              <button
                type="button"
                className="btn-add-toy"
                onClick={handleOpenCreate}
              >
                <span>➕</span> Add New Toy Product
              </button>
            </div>

            {/* Inventory Table */}
            {loading ? (
              <div style={{ textAlign: 'center', padding: '60px 0', color: 'var(--text-muted)' }}>
                <div style={{ fontSize: '32px', marginBottom: '8px' }}>⏳</div>
                <div>Loading catalog items from database…</div>
              </div>
            ) : filteredToys.length === 0 ? (
              <div className="admin-empty-table">
                <span style={{ fontSize: '36px', marginBottom: '8px' }}>📦</span>
                <h4>No toys matching your filter</h4>
                <p>Try searching for a different brand or category.</p>
              </div>
            ) : (
              <div className="table-responsive">
                <table className="admin-table">
                  <thead>
                    <tr>
                      <th style={{ width: '60px' }}>Item</th>
                      <th>Product Details</th>
                      <th>Category</th>
                      <th>Age Group</th>
                      <th>Price & MRP</th>
                      <th>Stock Status</th>
                      <th>Safety</th>
                      <th style={{ textAlign: 'right' }}>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredToys.map((toy) => (
                      <tr key={toy.id}>
                        <td>
                          <img
                            src={toy.imageUrl || 'https://images.unsplash.com/photo-1596461404969-9ae70f2830c1?auto=format&fit=crop&w=120&q=80'}
                            alt={toy.name}
                            className="toy-thumb"
                          />
                        </td>
                        <td>
                          <div className="toy-cell-title">{toy.name}</div>
                          <div className="toy-cell-brand">{toy.brand} • {toy.material}</div>
                        </td>
                        <td>
                          <span className="table-cat-badge">{toy.category.replace('_', ' ')}</span>
                        </td>
                        <td>
                          <span className="table-age-badge">{toy.ageGroup}</span>
                        </td>
                        <td>
                          <div className="price-tag">{formatINR(toy.price)}</div>
                          {toy.mrp && toy.mrp > toy.price && (
                            <div className="mrp-tag">MRP: {formatINR(toy.mrp)}</div>
                          )}
                        </td>
                        <td>
                          <span className={`stock-badge ${toy.stockQuantity < 25 ? 'low' : 'ok'}`}>
                            {toy.stockQuantity} in stock
                          </span>
                        </td>
                        <td>
                          {toy.safetyCertified ? (
                            <span className="badge-bis-ok">🛡️ BIS</span>
                          ) : (
                            <span className="badge-bis-no">Standard</span>
                          )}
                        </td>
                        <td style={{ textAlign: 'right' }}>
                          <div className="row-actions">
                            <button
                              type="button"
                              className="btn-edit-row"
                              onClick={() => handleOpenEdit(toy)}
                              title="Edit product specs & price"
                            >
                              ✏️ Edit
                            </button>
                            <button
                              type="button"
                              className="btn-delete-row"
                              onClick={() => handleDeleteToy(toy.id, toy.name)}
                              title="Delete from store catalog"
                            >
                              🗑️ Delete
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {/* ── TAB 2: DEMO PAYMENTS AUDIT ── */}
        {activeTab === 'payments' && (
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
              <div>
                <h3 style={{ fontSize: '16px', fontWeight: 700, margin: '0 0 4px' }}>Simulated Payment Ledger</h3>
                <p style={{ fontSize: '13px', color: 'var(--text-muted)', margin: 0 }}>
                  Real-time transaction log for demo payments processed through Spring Boot gateway
                </p>
              </div>
              <button
                type="button"
                className="btn-ghost"
                onClick={loadPayments}
              >
                🔄 Refresh Ledger
              </button>
            </div>

            {loadingPayments ? (
              <div style={{ textAlign: 'center', padding: '60px 0', color: 'var(--text-muted)' }}>
                <div style={{ fontSize: '32px', marginBottom: '8px' }}>⏳</div>
                <div>Fetching transaction records…</div>
              </div>
            ) : payments.length === 0 ? (
              <div className="admin-empty-table">
                <span style={{ fontSize: '36px', marginBottom: '8px' }}>💳</span>
                <h4>No transactions recorded yet</h4>
                <p>Transactions will show here as users simulate card and UPI checkouts.</p>
              </div>
            ) : (
              <div className="table-responsive">
                <table className="admin-table">
                  <thead>
                    <tr>
                      <th>Transaction ID</th>
                      <th>Order ID</th>
                      <th>Amount</th>
                      <th>Method</th>
                      <th>Status</th>
                      <th>Timestamp</th>
                    </tr>
                  </thead>
                  <tbody>
                    {payments.map((p) => (
                      <tr key={p.transactionId || p.id}>
                        <td>
                          <span style={{ fontFamily: 'monospace', fontWeight: 600, fontSize: '12px', color: 'var(--brand-navy)' }}>
                            {p.transactionId}
                          </span>
                        </td>
                        <td>
                          <span style={{ fontFamily: 'monospace', fontSize: '12px', color: 'var(--text-secondary)' }}>
                            {p.orderId}
                          </span>
                        </td>
                        <td>
                          <strong style={{ color: 'var(--text-primary)' }}>{formatINR(p.amount)}</strong>
                        </td>
                        <td>
                          <span className="table-method-pill">{p.paymentMethod}</span>
                        </td>
                        <td>
                          <span className={`status-pill ${p.status === 'SUCCESS' ? 'success' : p.status === 'FAILED' ? 'failed' : 'pending'}`}>
                            {p.status}
                          </span>
                        </td>
                        <td style={{ fontSize: '12.5px', color: 'var(--text-muted)' }}>
                          {p.createdAt ? new Date(p.createdAt).toLocaleString('en-IN') : 'Just now'}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}
      </div>

      {/* ── CREATE / EDIT TOY MODAL ── */}
      {isModalOpen && (
        <div className="modal-overlay" onClick={(e) => e.target === e.currentTarget && setIsModalOpen(false)}>
          <div className="modal-card admin-modal-card">
            <button
              className="modal-close"
              onClick={() => setIsModalOpen(false)}
            >
              ✕
            </button>

            <h2 className="modal-title" style={{ textAlign: 'left', marginBottom: '4px' }}>
              {editingToyId ? '✏️ Edit Toy Product' : '➕ Add New Toy Product'}
            </h2>
            <p className="modal-subtitle" style={{ textAlign: 'left', marginBottom: '20px' }}>
              {editingToyId ? 'Update product details, pricing, and inventory' : 'Publish a new item to the customer toy catalog'}
            </p>

            <form onSubmit={handleSubmitForm} className="admin-modal-form">
              <div className="form-row-2">
                <div className="form-group">
                  <label>Product Name *</label>
                  <input
                    type="text"
                    className="form-input"
                    required
                    placeholder="e.g. LEGO Technic Hypercar"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  />
                </div>
                <div className="form-group">
                  <label>Brand Name *</label>
                  <input
                    type="text"
                    className="form-input"
                    required
                    placeholder="e.g. LEGO, Hot Wheels, Hasbro"
                    value={formData.brand}
                    onChange={(e) => setFormData({ ...formData, brand: e.target.value })}
                  />
                </div>
              </div>

              <div className="form-row-3">
                <div className="form-group">
                  <label>Category *</label>
                  <select
                    className="form-input"
                    value={formData.category}
                    onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                  >
                    {CATEGORIES.map(c => (
                      <option key={c.value} value={c.value}>{c.label}</option>
                    ))}
                  </select>
                </div>

                <div className="form-group">
                  <label>Target Age Group *</label>
                  <select
                    className="form-input"
                    value={formData.ageGroup}
                    onChange={(e) => setFormData({ ...formData, ageGroup: e.target.value })}
                  >
                    {AGE_GROUPS.map(a => (
                      <option key={a} value={a}>{a}</option>
                    ))}
                  </select>
                </div>

                <div className="form-group">
                  <label>Material Composition</label>
                  <input
                    type="text"
                    className="form-input"
                    placeholder="e.g. Hardwood, ABS Plastic"
                    value={formData.material}
                    onChange={(e) => setFormData({ ...formData, material: e.target.value })}
                  />
                </div>
              </div>

              <div className="form-row-3">
                <div className="form-group">
                  <label>Selling Price (₹) *</label>
                  <input
                    type="number"
                    min="1"
                    className="form-input"
                    required
                    placeholder="e.g. 2499"
                    value={formData.price}
                    onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                  />
                </div>

                <div className="form-group">
                  <label>MRP / List Price (₹)</label>
                  <input
                    type="number"
                    min="1"
                    className="form-input"
                    placeholder="e.g. 2999"
                    value={formData.mrp}
                    onChange={(e) => setFormData({ ...formData, mrp: e.target.value })}
                  />
                </div>

                <div className="form-group">
                  <label>Stock Quantity</label>
                  <input
                    type="number"
                    min="0"
                    className="form-input"
                    placeholder="e.g. 50"
                    value={formData.stockQuantity}
                    onChange={(e) => setFormData({ ...formData, stockQuantity: e.target.value })}
                  />
                </div>
              </div>

              <div className="form-group">
                <label>Image URL (High-res toy photo)</label>
                <input
                  type="url"
                  className="form-input"
                  placeholder="https://images.unsplash.com/..."
                  value={formData.imageUrl}
                  onChange={(e) => setFormData({ ...formData, imageUrl: e.target.value })}
                />
              </div>

              <div className="form-group">
                <label>Product Description</label>
                <textarea
                  className="form-input"
                  rows="3"
                  placeholder="Provide features, dimensions, pieces count, and developmental benefits…"
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  style={{ resize: 'vertical' }}
                />
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '6px 0' }}>
                <input
                  type="checkbox"
                  id="safetyCheck"
                  checked={formData.safetyCertified}
                  onChange={(e) => setFormData({ ...formData, safetyCertified: e.target.checked })}
                  style={{ width: '16px', height: '16px', accentColor: 'var(--brand-navy)' }}
                />
                <label htmlFor="safetyCheck" style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text-primary)', cursor: 'pointer' }}>
                  🛡️ BIS Safety Certified (100% Non-Toxic & Child Safe)
                </label>
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '16px', borderTop: '1px solid var(--border-subtle)', paddingTop: '16px' }}>
                <button
                  type="button"
                  className="btn-ghost"
                  onClick={() => setIsModalOpen(false)}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="btn-primary"
                  style={{ minWidth: '140px' }}
                  disabled={submitting}
                >
                  {submitting ? 'Saving…' : editingToyId ? 'Update Toy Product' : 'Create Toy Product'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
