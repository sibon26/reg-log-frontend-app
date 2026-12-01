import { useState, useEffect } from 'react';
import toast from 'react-hot-toast';
import { adminService } from '../../services/adminService';

const formatINR = (val) => {
  if (val === undefined || val === null) return '₹0';
  return '₹' + Number(val).toLocaleString('en-IN');
};

export default function AdminPaymentsPage() {
  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadPayments = async () => {
    try {
      setLoading(true);
      const res = await adminService.getAllPayments();
      if (res.success && Array.isArray(res.data)) {
        setPayments(res.data);
      }
    } catch {
      toast.error('Failed to load payment ledger');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadPayments();
  }, []);

  return (
    <div className="admin-panel">
      <div className="admin-toolbar">
        <div>
          <h2 className="admin-panel-title">Simulated Payment Gateway Ledger ({payments.length})</h2>
          <p className="admin-panel-sub">Real-time audit log across all customers and test transactions</p>
        </div>
        <button type="button" className="btn-ghost" onClick={loadPayments}>
          🔄 Refresh Ledger
        </button>
      </div>

      {loading ? (
        <div className="admin-loading-box">Fetching payment records…</div>
      ) : payments.length === 0 ? (
        <div className="admin-empty-table">
          <h4>No payment transactions recorded yet</h4>
          <p>Simulated card, UPI, and net banking payments will appear here.</p>
        </div>
      ) : (
        <div className="table-responsive">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Transaction ID</th>
                <th>Order ID</th>
                <th>User ID</th>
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
                    <span style={{ fontFamily: 'monospace', fontWeight: 700, fontSize: '12px', color: 'var(--brand-navy)' }}>
                      {p.transactionId}
                    </span>
                  </td>
                  <td style={{ fontFamily: 'monospace', fontSize: '12px', color: 'var(--text-secondary)' }}>
                    {p.orderId}
                  </td>
                  <td style={{ fontSize: '12.5px', color: 'var(--text-muted)' }}>
                    #{p.userId}
                  </td>
                  <td className="price-tag">{formatINR(p.amount)}</td>
                  <td>
                    <span className="table-method-pill">{p.paymentMethod}</span>
                  </td>
                  <td>
                    <span className={`order-badge ${p.status === 'SUCCESS' ? 'pay-paid' : p.status === 'FAILED' ? 'pay-failed' : 'pay-pending'}`}>
                      {p.status}
                    </span>
                  </td>
                  <td style={{ fontSize: '12px', color: 'var(--text-muted)' }}>
                    {p.createdAt ? new Date(p.createdAt).toLocaleString('en-IN') : 'Recent'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
