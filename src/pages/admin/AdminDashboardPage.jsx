import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { adminService } from '../../services/adminService';

const formatINR = (val) => {
  if (val === undefined || val === null) return '₹0';
  return '₹' + Number(val).toLocaleString('en-IN');
};

export default function AdminDashboardPage() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [restockMap, setRestockMap] = useState({});

  const loadStats = async () => {
    try {
      setLoading(true);
      const res = await adminService.getDashboardStats();
      if (res.success && res.data) {
        setStats(res.data);
        const initialStock = {};
        (res.data.lowStockToys || []).forEach((t) => {
          initialStock[t.id] = t.stockQuantity + 25;
        });
        setRestockMap(initialStock);
      }
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Failed to load dashboard analytics');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadStats();
  }, []);

  const handleQuickRestock = async (toyId, toyName) => {
    const qty = Number(restockMap[toyId]);
    if (isNaN(qty) || qty < 0) {
      toast.error('Enter a valid stock number');
      return;
    }
    try {
      await adminService.updateProductStock(toyId, qty);
      toast.success(`Updated stock for "${toyName}" to ${qty} units`);
      loadStats();
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Failed to update stock');
    }
  };

  if (loading) {
    return (
      <div className="admin-loading-box">
        <div style={{ fontSize: '32px', marginBottom: '8px' }}>⏳</div>
        <div>Aggregating store revenue, orders, and inventory alerts…</div>
      </div>
    );
  }

  const chartPoints = stats?.revenueChart || [];
  const maxRev = Math.max(1, ...chartPoints.map((p) => Number(p.revenue || 0)));

  return (
    <div className="admin-stack">
      {/* KPI Summary Cards */}
      <div className="admin-kpi-grid">
        <div className="metric-card">
          <div className="metric-icon-box" style={{ background: 'var(--brand-navy-subtle)', color: 'var(--brand-navy)' }}>💰</div>
          <div>
            <span className="metric-label">Total Revenue (Paid/Confirmed)</span>
            <h3 className="metric-val">{formatINR(stats?.totalRevenue || 0)}</h3>
            <span className="metric-sub">Net confirmed sales</span>
          </div>
        </div>

        <div className="metric-card">
          <div className="metric-icon-box" style={{ background: 'var(--success-bg)', color: 'var(--success)' }}>📦</div>
          <div>
            <span className="metric-label">Total Orders</span>
            <h3 className="metric-val">{stats?.totalOrders || 0}</h3>
            <span className="metric-sub">Across all order statuses</span>
          </div>
        </div>

        <div className="metric-card">
          <div className="metric-icon-box" style={{ background: 'var(--bg-subtle)', color: 'var(--text-primary)' }}>👥</div>
          <div>
            <span className="metric-label">Total Customers</span>
            <h3 className="metric-val">{stats?.totalCustomers || 0}</h3>
            <span className="metric-sub">Registered customer accounts</span>
          </div>
        </div>

        <div className="metric-card">
          <div className="metric-icon-box" style={{ background: 'var(--brand-navy-subtle)', color: 'var(--brand-navy)' }}>🧸</div>
          <div>
            <span className="metric-label">Catalog Toys</span>
            <h3 className="metric-val">{stats?.totalToys || 0}</h3>
            <span className="metric-sub">Active SKUs in storefront</span>
          </div>
        </div>

        <div className="metric-card">
          <div className="metric-icon-box" style={{ background: 'var(--warning-bg)', color: 'var(--warning)' }}>⚠️</div>
          <div>
            <span className="metric-label">Low Stock Items (&lt;10)</span>
            <h3 className="metric-val">{stats?.lowStockCount || 0}</h3>
            <span className="metric-sub">Requires inventory restock</span>
          </div>
        </div>
      </div>

      {/* Analytics Chart + Low Stock Panel */}
      <div className="admin-two-col">
        {/* Revenue Overview Bar Chart */}
        <section className="admin-panel">
          <div className="admin-panel-header">
            <div>
              <h2 className="admin-panel-title">Sales & Revenue Overview</h2>
              <p className="admin-panel-sub">Confirmed order revenue grouped by order date</p>
            </div>
            <button type="button" className="btn-ghost" onClick={loadStats}>🔄 Refresh</button>
          </div>

          {chartPoints.length === 0 ? (
            <div className="admin-empty-table">No revenue data recorded yet.</div>
          ) : (
            <div className="rev-chart-container">
              {chartPoints.map((pt, idx) => {
                const pct = Math.max(12, Math.round((Number(pt.revenue) / maxRev) * 100));
                return (
                  <div key={idx} className="rev-bar-col">
                    <div className="rev-bar-amount">{formatINR(pt.revenue)}</div>
                    <div className="rev-bar-track">
                      <div className="rev-bar-fill" style={{ height: `${pct}%` }} />
                    </div>
                    <div className="rev-bar-label">{pt.label}</div>
                    <div className="rev-bar-orders">{pt.orders} order{pt.orders !== 1 ? 's' : ''}</div>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        {/* Low Stock Alert Panel */}
        <section className="admin-panel">
          <div className="admin-panel-header">
            <div>
              <h2 className="admin-panel-title">⚠️ Low Stock Alert (&lt; 10 units)</h2>
              <p className="admin-panel-sub">Immediate restock needed to avoid stockouts</p>
            </div>
            <Link to="/admin/products" className="auth-link" style={{ fontSize: '12.5px' }}>
              All Inventory →
            </Link>
          </div>

          {(stats?.lowStockToys || []).length === 0 ? (
            <div className="admin-empty-table" style={{ padding: '32px 0' }}>
              ✅ All toys have healthy stock levels (≥ 10 units).
            </div>
          ) : (
            <div className="low-stock-list">
              {stats.lowStockToys.map((toy) => (
                <div key={toy.id} className="low-stock-row">
                  <div className="low-stock-info">
                    <div className="low-stock-name">{toy.name}</div>
                    <div className="low-stock-meta">
                      {toy.brand} • <span className="stock-badge low">{toy.stockQuantity} left</span>
                    </div>
                  </div>
                  <div className="low-stock-actions">
                    <input
                      type="number"
                      min="0"
                      className="quick-stock-input"
                      value={restockMap[toy.id] ?? toy.stockQuantity}
                      onChange={(e) => setRestockMap({ ...restockMap, [toy.id]: e.target.value })}
                    />
                    <button
                      type="button"
                      className="btn-edit-row"
                      onClick={() => handleQuickRestock(toy.id, toy.name)}
                    >
                      Restock
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>

      {/* 5 Most Recent Orders */}
      <section className="admin-panel">
        <div className="admin-panel-header">
          <div>
            <h2 className="admin-panel-title">Recent 5 Orders</h2>
            <p className="admin-panel-sub">Latest customer transactions requiring fulfillment</p>
          </div>
          <Link to="/admin/orders" className="auth-link" style={{ fontSize: '13px' }}>
            Manage All Orders →
          </Link>
        </div>

        {(stats?.recentOrders || []).length === 0 ? (
          <div className="admin-empty-table">No orders placed yet.</div>
        ) : (
          <div className="table-responsive">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Order #</th>
                  <th>Customer</th>
                  <th>Items</th>
                  <th>Amount</th>
                  <th>Payment</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {stats.recentOrders.map((order) => (
                  <tr key={order.id}>
                    <td>
                      <span style={{ fontFamily: 'monospace', fontWeight: 700, color: 'var(--brand-navy)' }}>
                        {order.orderNumber}
                      </span>
                    </td>
                    <td>
                      <div className="toy-cell-title">{order.customerName}</div>
                      <div className="toy-cell-brand">{order.customerEmail}</div>
                    </td>
                    <td style={{ fontSize: '12.5px', color: 'var(--text-secondary)' }}>
                      {order.items?.length || 0} item(s)
                    </td>
                    <td className="price-tag">{formatINR(order.totalAmount)}</td>
                    <td>
                      <span className={`order-badge pay-${(order.paymentStatus || 'PENDING').toLowerCase()}`}>
                        {order.paymentStatus}
                      </span>
                    </td>
                    <td>
                      <span className={`order-badge status-${(order.status || 'PENDING').toLowerCase()}`}>
                        {order.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
