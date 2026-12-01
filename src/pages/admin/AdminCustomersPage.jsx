import { useState, useEffect } from 'react';
import toast from 'react-hot-toast';
import { adminService } from '../../services/adminService';

const formatINR = (val) => {
  if (val === undefined || val === null) return '₹0';
  return '₹' + Number(val).toLocaleString('en-IN');
};

export default function AdminCustomersPage() {
  const [customers, setCustomers] = useState([]);
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [totalElements, setTotalElements] = useState(0);
  const [loading, setLoading] = useState(true);

  const loadCustomers = async (query = search, targetPage = page) => {
    try {
      setLoading(true);
      const res = await adminService.getCustomers({ search: query, page: targetPage, size: 15 });
      if (res.success && res.data) {
        setCustomers(res.data.content || []);
        setTotalPages(res.data.totalPages || 0);
        setTotalElements(res.data.totalElements || 0);
      }
    } catch {
      toast.error('Failed to load customers');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const timer = setTimeout(() => {
      loadCustomers(search, page);
    }, 200);
    return () => clearTimeout(timer);
  }, [search, page]);

  const handleToggleStatus = async (cust) => {
    try {
      const nextState = !cust.enabled;
      const res = await adminService.toggleCustomerStatus(cust.id, nextState);
      if (res.success && res.data) {
        setCustomers((prev) => prev.map((c) => (c.id === cust.id ? res.data : c)));
        toast.success(nextState ? `${cust.fullName} activated` : `${cust.fullName} blocked`);
      }
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Failed to update customer status');
    }
  };

  return (
    <div className="admin-panel">
      <div className="admin-toolbar">
        <div className="admin-toolbar-left">
          <div className="admin-search-wrapper">
            <span className="search-icon">🔍</span>
            <input
              type="text"
              className="admin-search-input"
              placeholder="Search customer by name, email, or mobile…"
              value={search}
              onChange={(e) => { setSearch(e.target.value); setPage(0); }}
            />
            {search && (
              <button className="search-clear-btn" onClick={() => { setSearch(''); setPage(0); }}>✕</button>
            )}
          </div>
          <span style={{ fontSize: '13px', color: 'var(--text-secondary)', fontWeight: 500 }}>
            Total Customers: <strong>{totalElements}</strong>
          </span>
        </div>

        <button type="button" className="btn-ghost" onClick={() => loadCustomers(search, page)}>
          🔄 Refresh
        </button>
      </div>

      {loading ? (
        <div className="admin-loading-box">Loading customer directory…</div>
      ) : customers.length === 0 ? (
        <div className="admin-empty-table">
          <h4>No customers found</h4>
          <p>Try clearing your search filter.</p>
        </div>
      ) : (
        <>
          <div className="table-responsive">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Customer</th>
                  <th>Mobile</th>
                  <th>Joined Date</th>
                  <th>Total Orders</th>
                  <th>Total Spend</th>
                  <th>Account Status</th>
                  <th style={{ textAlign: 'right' }}>Access Control</th>
                </tr>
              </thead>
              <tbody>
                {customers.map((c) => (
                  <tr key={c.id}>
                    <td>
                      <div className="toy-cell-title">{c.fullName}</div>
                      <div className="toy-cell-brand">{c.email}</div>
                    </td>
                    <td style={{ fontFamily: 'monospace', fontSize: '13px', color: 'var(--text-secondary)' }}>
                      {c.mobileNumber}
                    </td>
                    <td style={{ fontSize: '12.5px', color: 'var(--text-muted)' }}>
                      {c.createdAt ? new Date(c.createdAt).toLocaleDateString('en-IN') : '—'}
                    </td>
                    <td>
                      <span className="table-cat-badge">{c.totalOrders} orders</span>
                    </td>
                    <td className="price-tag">{formatINR(c.totalSpend)}</td>
                    <td>
                      <span className={`order-badge ${c.enabled ? 'pay-paid' : 'pay-failed'}`}>
                        {c.enabled ? 'Active' : 'Blocked'}
                      </span>
                    </td>
                    <td style={{ textAlign: 'right' }}>
                      <button
                        type="button"
                        className={`status-switch-btn ${c.enabled ? 'active' : 'inactive'}`}
                        onClick={() => handleToggleStatus(c)}
                      >
                        {c.enabled ? 'Block Account' : 'Unblock Account'}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {totalPages > 1 && (
            <div className="admin-pagination">
              <button
                type="button"
                className="btn-ghost"
                disabled={page === 0}
                onClick={() => setPage((p) => Math.max(0, p - 1))}
              >
                ← Previous
              </button>
              <span style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>
                Page <strong>{page + 1}</strong> of <strong>{totalPages}</strong>
              </span>
              <button
                type="button"
                className="btn-ghost"
                disabled={page + 1 >= totalPages}
                onClick={() => setPage((p) => p + 1)}
              >
                Next →
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
