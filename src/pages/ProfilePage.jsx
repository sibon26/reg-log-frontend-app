import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { authService } from '../services/authService';
import { toyService } from '../services/toyService';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import ThemeToggle from '../components/ThemeToggle';
import StoreFooter from '../components/StoreFooter';
import ToyBoxDrawer from '../components/ToyBoxDrawer';
import DemoCheckout from '../components/DemoCheckout';
import PlayWonderMark, { PlayWonderWordmark } from '../components/PlayWonderLogo';
import './ToysHome.css';

const formatINR = (val) => {
  if (val === undefined || val === null) return '₹0';
  return '₹' + Number(val).toLocaleString('en-IN');
};

export default function ProfilePage() {
  const { user, refreshUser, logout } = useAuth();
  const { cart, setIsCartOpen, addToCart, clearCart } = useCart();
  const navigate = useNavigate();

  const [fullName, setFullName] = useState('');
  const [mobileNumber, setMobileNumber] = useState('');
  const [defaultAddress, setDefaultAddress] = useState('');
  const [defaultCity, setDefaultCity] = useState('');
  const [defaultPincode, setDefaultPincode] = useState('');
  const [saving, setSaving] = useState(false);

  const [alerts, setAlerts] = useState([]);
  const [loadingAlerts, setLoadingAlerts] = useState(true);
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [checkoutOrderData, setCheckoutOrderData] = useState(null);

  useEffect(() => {
    if (!user) return;
    setFullName(user.fullName || '');
    setMobileNumber(user.mobileNumber || '');
    setDefaultAddress(user.defaultAddress || '');
    setDefaultCity(user.defaultCity || '');
    setDefaultPincode(user.defaultPincode || '');
  }, [user]);

  const loadAlerts = async () => {
    try {
      setLoadingAlerts(true);
      const res = await toyService.getMyStockAlerts();
      if (res.success && Array.isArray(res.data)) {
        setAlerts(res.data);
      }
    } catch {
      // ignore
    } finally {
      setLoadingAlerts(false);
    }
  };

  useEffect(() => {
    loadAlerts();
  }, []);

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    try {
      setSaving(true);
      const res = await authService.updateProfile({
        fullName,
        mobileNumber,
        defaultAddress,
        defaultCity,
        defaultPincode,
      });
      if (res.success) {
        await refreshUser();
        toast.success('Profile & default shipping address updated!');
      }
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Could not update profile');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="toys-page">
      <header className="toys-nav">
        <div className="nav-brand-group" style={{ cursor: 'pointer' }} onClick={() => navigate('/home')}>
          <PlayWonderMark size={40} />
          <div>
            <span className="brand-title-main"><PlayWonderWordmark /></span>
            <span className="brand-title-sub">My Profile &amp; Preferences</span>
          </div>
        </div>

        <div className="toys-nav-actions">
          <Link to="/home" className="btn-toy-history" style={{ textDecoration: 'none' }}>
            ← Storefront
          </Link>
          <Link to="/orders" className="btn-toy-history" style={{ textDecoration: 'none' }}>
            📦 My Orders
          </Link>
          <button type="button" className="btn-toy-cart" onClick={() => setIsCartOpen(true)}>
            <span>🎁</span>
            <span>Toy Box</span>
            {cart.length > 0 && <span className="cart-count-badge">{cart.length}</span>}
          </button>
          <ThemeToggle />
          <button className="btn-toy-logout" onClick={logout}>Logout</button>
        </div>
      </header>

      <main className="toys-grid-wrapper" style={{ paddingTop: '28px', maxWidth: '1040px', width: '100%' }}>
        <div className="profile-grid-layout">
          {/* Left: Profile & Default Delivery Address */}
          <section className="my-order-card">
            <h2 style={{ fontSize: '20px', fontWeight: 800, margin: '0 0 6px' }}>👤 Customer Profile &amp; Address</h2>
            <p style={{ fontSize: '13px', color: 'var(--text-secondary)', margin: '0 0 18px' }}>
              Saved address details automatically pre-fill during Toy Box checkout.
            </p>

            <form onSubmit={handleSaveProfile} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <div className="drawer-filter-field">
                <label className="drawer-field-lbl">Email Address</label>
                <input type="email" className="toy-coupon-input" value={user?.email || ''} disabled />
              </div>

              <div className="drawer-filter-field">
                <label className="drawer-field-lbl">Full Name *</label>
                <input
                  type="text"
                  className="toy-coupon-input"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                />
              </div>

              <div className="drawer-filter-field">
                <label className="drawer-field-lbl">Mobile Number (10 digits) *</label>
                <input
                  type="text"
                  className="toy-coupon-input"
                  required
                  pattern="[0-9]{10}"
                  value={mobileNumber}
                  onChange={(e) => setMobileNumber(e.target.value)}
                />
              </div>

              <div className="drawer-filter-field">
                <label className="drawer-field-lbl">Default Delivery Address</label>
                <input
                  type="text"
                  className="toy-coupon-input"
                  placeholder="House / Flat, Street Name"
                  value={defaultAddress}
                  onChange={(e) => setDefaultAddress(e.target.value)}
                />
              </div>

              <div className="cart-shipping-grid">
                <div className="drawer-filter-field">
                  <label className="drawer-field-lbl">City</label>
                  <input
                    type="text"
                    className="toy-coupon-input"
                    placeholder="Bengaluru / Mumbai"
                    value={defaultCity}
                    onChange={(e) => setDefaultCity(e.target.value)}
                  />
                </div>
                <div className="drawer-filter-field">
                  <label className="drawer-field-lbl">Pincode</label>
                  <input
                    type="text"
                    className="toy-coupon-input"
                    placeholder="560038"
                    value={defaultPincode}
                    onChange={(e) => setDefaultPincode(e.target.value)}
                  />
                </div>
              </div>

              <button type="submit" className="btn-toy-checkout" disabled={saving} style={{ marginTop: '6px' }}>
                {saving ? 'Saving Changes…' : '💾 Save Profile & Address'}
              </button>
            </form>
          </section>

          {/* Right: Back-in-Stock Alerts */}
          <section className="my-order-card">
            <h2 style={{ fontSize: '20px', fontWeight: 800, margin: '0 0 6px' }}>🔔 Back-in-Stock Alerts</h2>
            <p style={{ fontSize: '13px', color: 'var(--text-secondary)', margin: '0 0 18px' }}>
              Toys you subscribed to for restock notifications. Move available items straight to your Toy Box!
            </p>

            {loadingAlerts ? (
              <div style={{ color: 'var(--text-muted)', fontSize: '13px' }}>Loading alerts…</div>
            ) : alerts.length === 0 ? (
              <div className="toys-empty-box" style={{ padding: '28px 16px', margin: 0 }}>
                <div style={{ fontSize: '28px', marginBottom: '6px' }}>🔔</div>
                <div style={{ fontWeight: 700, fontSize: '14px' }}>No Restock Alerts Set</div>
                <p style={{ fontSize: '12.5px', color: 'var(--text-secondary)', margin: '4px 0 0' }}>
                  Click &ldquo;Notify Me&rdquo; on any out-of-stock toy to track when it returns.
                </p>
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                {alerts.map((toy) => (
                  <div key={`alert-${toy.id}`} className="rail-deal-item">
                    <Link to={`/products/${toy.id}`} className="rail-deal-thumb-link">
                      <img src={toy.imageUrl} alt={toy.name} className="rail-deal-thumb" />
                    </Link>
                    <div className="rail-deal-info">
                      <Link to={`/products/${toy.id}`} className="rail-deal-name">{toy.name}</Link>
                      <div style={{ fontSize: '11.5px', color: toy.stockQuantity > 0 ? 'var(--success)' : 'var(--warning)', fontWeight: 700 }}>
                        {toy.stockQuantity > 0 ? `✓ Back in Stock (${toy.stockQuantity} available)` : '⏳ Waiting for Restock'}
                      </div>
                      <div className="rail-deal-price">{formatINR(toy.price)}</div>
                    </div>
                    {toy.stockQuantity > 0 ? (
                      <button type="button" className="age-btn active" onClick={() => addToCart(toy)}>
                        + Box
                      </button>
                    ) : (
                      <button
                        type="button"
                        className="age-btn"
                        onClick={async () => {
                          await toyService.toggleStockAlert(toy.id);
                          loadAlerts();
                        }}
                      >
                        ✕
                      </button>
                    )}
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>
      </main>

      <ToyBoxDrawer
        onStartCheckout={(payload) => {
          setCheckoutOrderData(payload);
          setCheckoutOpen(true);
        }}
      />

      <DemoCheckout
        isOpen={checkoutOpen}
        onClose={() => setCheckoutOpen(false)}
        orderData={checkoutOrderData}
        onPaymentSuccess={clearCart}
      />

      <StoreFooter />
    </div>
  );
}
