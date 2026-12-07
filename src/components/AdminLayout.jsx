import { useState } from 'react';
import { NavLink, Outlet, useNavigate, useLocation } from 'react-router-dom';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';
import ThemeToggle from './ThemeToggle';
import PlayWonderMark, { PlayWonderWordmark } from './PlayWonderLogo';
import '../pages/Admin.css';

const NAV_ITEMS = [
  { to: '/admin/dashboard', icon: '📊', label: 'Dashboard' },
  { to: '/admin/products', icon: '🧸', label: 'Toy Inventory' },
  { to: '/admin/categories', icon: '🏷️', label: 'Categories' },
  { to: '/admin/orders', icon: '📦', label: 'Orders' },
  { to: '/admin/customers', icon: '👥', label: 'Customers' },
  { to: '/admin/coupons', icon: '🎟️', label: 'Coupons' },
  { to: '/admin/reviews', icon: '⭐', label: 'Reviews' },
  { to: '/admin/payments', icon: '💳', label: 'Payments' },
];

export default function AdminLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const currentItem = NAV_ITEMS.find((item) => location.pathname.startsWith(item.to)) || NAV_ITEMS[0];

  const handleLogout = async () => {
    await logout();
    toast.success('Admin signed out');
    navigate('/admin/login');
  };

  return (
    <div className="admin-shell">
      {/* Mobile Sidebar Backdrop */}
      {sidebarOpen && (
        <div className="admin-sidebar-backdrop" onClick={() => setSidebarOpen(false)} />
      )}

      {/* Left Sidebar */}
      <aside className={`admin-sidebar ${sidebarOpen ? 'open' : ''}`}>
        <div className="admin-sidebar-brand">
          <PlayWonderMark size={38} />
          <div>
            <div className="admin-brand-name"><PlayWonderWordmark /></div>
            <div className="admin-brand-sub">Admin Console</div>
          </div>
        </div>

        <nav className="admin-sidebar-nav">
          <div className="admin-nav-section-label">Management</div>
          {NAV_ITEMS.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              onClick={() => setSidebarOpen(false)}
              className={({ isActive }) => `admin-nav-link ${isActive ? 'active' : ''}`}
            >
              <span className="admin-nav-icon">{item.icon}</span>
              <span>{item.label}</span>
            </NavLink>
          ))}
        </nav>

        <div className="admin-sidebar-footer">
          <button
            type="button"
            className="btn-store-preview"
            style={{ width: '100%', justifyContent: 'center', display: 'flex', gap: '6px', alignItems: 'center' }}
            onClick={() => navigate('/home')}
          >
            <span>🛒</span> View Storefront
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="admin-main-wrapper">
        <header className="admin-topbar">
          <div className="admin-topbar-left">
            <button
              type="button"
              className="admin-mobile-toggle"
              onClick={() => setSidebarOpen((o) => !o)}
              aria-label="Toggle Menu"
            >
              ☰
            </button>
            <div>
              <h1 className="admin-header-title">
                {currentItem.icon} {currentItem.label}
              </h1>
              <span className="admin-header-subtitle">
                PlayWonder Toys India • Enterprise Operations
              </span>
            </div>
          </div>

          <div className="admin-header-actions">
            <ThemeToggle />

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
            >
              Logout
            </button>
          </div>
        </header>

        <main className="admin-page-content">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
