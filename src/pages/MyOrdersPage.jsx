import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { toyService } from '../services/toyService';
import { useAuth } from '../context/AuthContext';
import ThemeToggle from '../components/ThemeToggle';
import StoreFooter from '../components/StoreFooter';
import PlayWonderMark, { PlayWonderWordmark } from '../components/PlayWonderLogo';
import './ToysHome.css';

const formatINR = (val) => {
  if (val === undefined || val === null) return '₹0';
  return '₹' + Number(val).toLocaleString('en-IN');
};

export default function MyOrdersPage() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadOrders = async () => {
    try {
      setLoading(true);
      const res = await toyService.getMyOrders();
      if (res.success && Array.isArray(res.data)) {
        setOrders(res.data);
      }
    } catch {
      toast.error('Failed to load your orders');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadOrders();
  }, []);

  return (
    <div className="toys-page">
      <header className="toys-nav">
        <div className="nav-brand-group" style={{ cursor: 'pointer' }} onClick={() => navigate('/home')}>
          <PlayWonderMark size={40} />
          <div>
            <span className="brand-title-main"><PlayWonderWordmark /></span>
            <span className="brand-title-sub">My Orders &amp; Reviews</span>
          </div>
        </div>

        <div className="toys-nav-actions">
          <Link to="/home" className="btn-toy-history" style={{ textDecoration: 'none' }}>
            ← Back to Storefront
          </Link>
          <ThemeToggle />
          <Link to="/profile" className="toy-user-pill" style={{ textDecoration: 'none' }} title="My Profile & Alerts">
            <span className="user-avatar-dot">{user?.fullName ? user.fullName[0].toUpperCase() : 'U'}</span>
            <span>{user?.fullName || 'Explorer'}</span>
          </Link>
          <button className="btn-toy-logout" onClick={logout}>Logout</button>
        </div>
      </header>

      <main className="toys-grid-wrapper" style={{ paddingTop: '28px', maxWidth: '980px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
          <div>
            <h1 style={{ fontSize: '24px', fontWeight: 800, margin: '0 0 4px' }}>My Toy Orders</h1>
            <p style={{ fontSize: '13.5px', color: 'var(--text-secondary)', margin: 0 }}>
              Track order status and leave verified buyer reviews on delivered toys
            </p>
          </div>
          <button type="button" className="btn-ghost" onClick={loadOrders}>🔄 Refresh</button>
        </div>

        {loading ? (
          <div style={{ textAlign: 'center', padding: '60px 0', color: 'var(--text-muted)' }}>
            Loading your order history…
          </div>
        ) : orders.length === 0 ? (
          <div className="toys-empty-box">
            <h3>No Orders Placed Yet</h3>
            <p style={{ color: 'var(--text-secondary)', margin: '6px 0 16px' }}>
              Explore our 850+ toy catalog and place your first order!
            </p>
            <Link to="/home" className="btn-primary" style={{ display: 'inline-block', width: 'auto' }}>
              Browse Toys →
            </Link>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            {orders.map((order) => (
              <section key={order.id} className="my-order-card">
                <div className="my-order-header">
                  <div>
                    <div style={{ fontFamily: 'monospace', fontWeight: 700, fontSize: '14px', color: 'var(--brand-navy)' }}>
                      {order.orderNumber}
                    </div>
                      <div style={{ fontSize: '12px', color: 'var(--text-muted)', marginTop: '2px' }}>
                        Placed on {order.createdAt ? new Date(order.createdAt).toLocaleString('en-IN') : 'Recent'} •{' '}
                        {order.paymentMethod} ({order.paymentStatus})
                      </div>
                      {order.shippingAddress && (
                        <div style={{ fontSize: '12px', color: 'var(--text-secondary)', marginTop: '3px' }}>
                          🚚 {order.shippingAddress}, {order.shippingCity} - {order.shippingPincode}
                          {order.giftWrap ? ` • 🎁 Gift Wrapped${order.giftMessage ? ` ("${order.giftMessage}")` : ''}` : ''}
                        </div>
                      )}
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
                      <span className={`order-badge status-${(order.status || 'PENDING').toLowerCase()}`}>
                        {order.status}
                      </span>
                      <strong style={{ fontSize: '16px', color: 'var(--text-primary)' }}>
                        {formatINR(order.totalAmount)}
                      </strong>
                      {(order.status === 'PENDING' || order.status === 'CONFIRMED') && (
                        <button
                          type="button"
                          className="btn-cancel-order"
                          onClick={async () => {
                            if (!window.confirm(`Cancel order ${order.orderNumber} and restore toy stock?`)) return;
                            try {
                              const res = await toyService.cancelOrder(order.id);
                              if (res.success) {
                                toast.success(`Order ${order.orderNumber} cancelled & stock restored`);
                                loadOrders();
                              }
                            } catch (err) {
                              toast.error(err?.response?.data?.message || 'Unable to cancel order');
                            }
                          }}
                        >
                          ✕ Cancel Order
                        </button>
                      )}
                    </div>
                </div>

                <div className="my-order-items">
                  {(order.items || []).map((item) => (
                    <div key={item.id} className="my-order-item-row">
                      <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                        <img
                          src={item.imageUrl || 'https://images.unsplash.com/photo-1596461404969-9ae70f2830c1?auto=format&fit=crop&w=120&q=80'}
                          alt={item.toyName}
                          className="cart-toy-thumb"
                        />
                        <div>
                          <Link
                            to={`/products/${item.toyId}`}
                            style={{ fontWeight: 700, fontSize: '14px', color: 'var(--text-primary)', textDecoration: 'none' }}
                          >
                            {item.toyName}
                          </Link>
                          <div style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>
                            {item.brand} • Qty: {item.quantity} × {formatINR(item.unitPrice)}
                          </div>
                        </div>
                      </div>

                      {(order.status === 'DELIVERED' || order.paymentStatus === 'PAID') && (
                        <button
                          type="button"
                          className="btn-rate-review"
                          onClick={() => navigate(`/products/${item.toyId}#reviews`)}
                        >
                          ⭐ Rate &amp; Review
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              </section>
            ))}
          </div>
        )}
      </main>

      <StoreFooter />
    </div>
  );
}
