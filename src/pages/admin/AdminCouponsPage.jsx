import { useState, useEffect } from 'react';
import toast from 'react-hot-toast';
import { adminService } from '../../services/adminService';

const formatINR = (val) => {
  if (val === undefined || val === null) return '₹0';
  return '₹' + Number(val).toLocaleString('en-IN');
};

const EMPTY_COUPON = {
  code: '',
  discountType: 'PERCENTAGE',
  discountValue: '15',
  minOrderAmount: '500',
  expiryDate: new Date(Date.now() + 90 * 86400000).toISOString().split('T')[0],
  usageLimit: '100',
  active: true,
};

export default function AdminCouponsPage() {
  const [coupons, setCoupons] = useState([]);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState(EMPTY_COUPON);
  const [submitting, setSubmitting] = useState(false);

  const loadCoupons = async () => {
    try {
      setLoading(true);
      const res = await adminService.getCoupons();
      if (res.success && Array.isArray(res.data)) {
        setCoupons(res.data);
      }
    } catch {
      toast.error('Failed to load coupons');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCoupons();
  }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    if (!form.code.trim() || !form.discountValue || !form.expiryDate) {
      toast.error('Please fill all required coupon fields');
      return;
    }

    setSubmitting(true);
    try {
      const payload = {
        ...form,
        code: form.code.trim().toUpperCase(),
        discountValue: Number(form.discountValue),
        minOrderAmount: Number(form.minOrderAmount) || 0,
        usageLimit: Number(form.usageLimit) || 100,
      };
      const res = await adminService.createCoupon(payload);
      if (res.success) {
        toast.success(`Coupon ${payload.code} created!`);
        setForm(EMPTY_COUPON);
        loadCoupons();
      }
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Failed to create coupon');
    } finally {
      setSubmitting(false);
    }
  };

  const handleToggle = async (coupon) => {
    try {
      const res = await adminService.toggleCouponStatus(coupon.id);
      if (res.success && res.data) {
        setCoupons((prev) => prev.map((c) => (c.id === coupon.id ? res.data : c)));
        toast.success(`${coupon.code} ${res.data.active ? 'activated' : 'deactivated'}`);
      }
    } catch {
      toast.error('Failed to toggle coupon');
    }
  };

  const handleDelete = async (coupon) => {
    if (!window.confirm(`Delete promo code "${coupon.code}"?`)) return;
    try {
      await adminService.deleteCoupon(coupon.id);
      toast.success(`Deleted ${coupon.code}`);
      setCoupons((prev) => prev.filter((c) => c.id !== coupon.id));
    } catch {
      toast.error('Failed to delete coupon');
    }
  };

  return (
    <div className="admin-stack">
      {/* Generator Form */}
      <section className="admin-panel">
        <div className="admin-panel-header" style={{ marginBottom: '16px' }}>
          <div>
            <h2 className="admin-panel-title">🎟️ Generate New Promo Coupon</h2>
            <p className="admin-panel-sub">Coupons created here can be applied immediately in the customer Toy Box cart</p>
          </div>
        </div>

        <form onSubmit={handleCreate} className="coupon-generator-grid">
          <div className="form-group">
            <label>Promo Code *</label>
            <input
              type="text"
              className="form-input"
              required
              placeholder="e.g. KIDS25"
              value={form.code}
              onChange={(e) => setForm({ ...form, code: e.target.value.toUpperCase() })}
            />
          </div>

          <div className="form-group">
            <label>Discount Type *</label>
            <select
              className="form-input"
              value={form.discountType}
              onChange={(e) => setForm({ ...form, discountType: e.target.value })}
            >
              <option value="PERCENTAGE">Percentage (%)</option>
              <option value="FIXED">Fixed Amount (₹)</option>
            </select>
          </div>

          <div className="form-group">
            <label>Value ({form.discountType === 'PERCENTAGE' ? '%' : '₹'}) *</label>
            <input
              type="number"
              min="1"
              className="form-input"
              required
              value={form.discountValue}
              onChange={(e) => setForm({ ...form, discountValue: e.target.value })}
            />
          </div>

          <div className="form-group">
            <label>Min Order (₹)</label>
            <input
              type="number"
              min="0"
              className="form-input"
              value={form.minOrderAmount}
              onChange={(e) => setForm({ ...form, minOrderAmount: e.target.value })}
            />
          </div>

          <div className="form-group">
            <label>Expiry Date *</label>
            <input
              type="date"
              className="form-input"
              required
              value={form.expiryDate}
              onChange={(e) => setForm({ ...form, expiryDate: e.target.value })}
            />
          </div>

          <div className="form-group">
            <label>Usage Limit</label>
            <input
              type="number"
              min="1"
              className="form-input"
              value={form.usageLimit}
              onChange={(e) => setForm({ ...form, usageLimit: e.target.value })}
            />
          </div>

          <div style={{ display: 'flex', alignItems: 'flex-end' }}>
            <button type="submit" className="btn-add-toy" style={{ width: '100%', justifyContent: 'center' }} disabled={submitting}>
              {submitting ? 'Generating…' : '➕ Create Coupon'}
            </button>
          </div>
        </form>
      </section>

      {/* Coupons Tracking Table */}
      <section className="admin-panel">
        <div className="admin-panel-header">
          <div>
            <h2 className="admin-panel-title">Active & Expired Coupons ({coupons.length})</h2>
            <p className="admin-panel-sub">Monitor promo redemptions, expiry status, and usage caps</p>
          </div>
        </div>

        {loading ? (
          <div className="admin-loading-box">Loading coupons…</div>
        ) : (
          <div className="table-responsive">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Code</th>
                  <th>Discount</th>
                  <th>Min Spend</th>
                  <th>Usage</th>
                  <th>Expiry Date</th>
                  <th>Status</th>
                  <th style={{ textAlign: 'right' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {coupons.map((c) => (
                  <tr key={c.id}>
                    <td>
                      <span className="coupon-code-pill">{c.code}</span>
                    </td>
                    <td className="price-tag">
                      {c.discountType === 'PERCENTAGE' ? `${c.discountValue}% OFF` : `${formatINR(c.discountValue)} OFF`}
                    </td>
                    <td style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>
                      {formatINR(c.minOrderAmount)}
                    </td>
                    <td style={{ fontSize: '13px', fontWeight: 600 }}>
                      {c.usedCount} / {c.usageLimit}
                    </td>
                    <td style={{ fontSize: '12.5px', color: c.expired ? 'var(--error)' : 'var(--text-secondary)' }}>
                      {c.expiryDate} {c.expired && '(Expired)'}
                    </td>
                    <td>
                      {c.expired ? (
                        <span className="order-badge pay-failed">Expired</span>
                      ) : (
                        <button
                          type="button"
                          className={`status-switch-btn ${c.active ? 'active' : 'inactive'}`}
                          onClick={() => handleToggle(c)}
                        >
                          {c.active ? '● Active' : '○ Disabled'}
                        </button>
                      )}
                    </td>
                    <td style={{ textAlign: 'right' }}>
                      <button type="button" className="btn-delete-row" onClick={() => handleDelete(c)}>
                        🗑️ Delete
                      </button>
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
