import { useState, useEffect } from 'react';
import toast from 'react-hot-toast';
import { paymentService } from '../services/paymentService';
import './PaymentModal.css';

const formatINR = (val) => {
  if (val === undefined || val === null) return '₹0';
  return '₹' + Number(val).toLocaleString('en-IN');
};

export default function PaymentHistoryModal({ isOpen, onClose }) {
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!isOpen) return;

    let isMounted = true;
    setLoading(true);

    const fetchHistory = async () => {
      try {
        const res = await paymentService.getPaymentHistory();
        if (isMounted) {
          if (res.success && Array.isArray(res.data)) {
            setHistory(res.data);
          } else {
            setHistory([]);
          }
        }
      } catch (err) {
        if (isMounted) {
          toast.error(err.response?.data?.message || 'Failed to fetch payment history');
        }
      } finally {
        if (isMounted) setLoading(false);
      }
    };

    fetchHistory();

    return () => {
      isMounted = false;
    };
  }, [isOpen]);

  if (!isOpen) return null;

  return (
    <div className="payment-modal-backdrop" onClick={onClose}>
      <div className="history-modal-card" onClick={(e) => e.stopPropagation()}>
        <div className="payment-modal-header">
          <div className="modal-header-left">
            <span className="gateway-badge">Database Ledger</span>
            <h3 className="gateway-title">Payment & Transaction History</h3>
          </div>
          <button className="btn-close-modal" onClick={onClose} title="Close">
            ✕
          </button>
        </div>

        <div className="history-list-container">
          {loading ? (
            <div style={{ textAlign: 'center', padding: '40px 0', color: 'var(--text-secondary)' }}>
              <div>Loading transaction history...</div>
            </div>
          ) : history.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '48px 0', color: 'var(--text-secondary)' }}>
              <div style={{ fontSize: '16px', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '4px' }}>
                No Payment Records Found
              </div>
              <div style={{ fontSize: '13px' }}>
                Complete an order using the Demo Payment Gateway to view transaction records here.
              </div>
            </div>
          ) : (
            history.map((item) => (
              <div key={item.id || item.transactionId} className="history-card-item">
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
                    <span className="detail-val-mono" style={{ fontSize: '13px', fontWeight: 700 }}>
                      {item.transactionId}
                    </span>
                    <span
                      className={`badge-status ${
                        item.status === 'SUCCESS'
                          ? 'badge-status-success'
                          : item.status === 'PENDING'
                          ? 'badge-status-pending'
                          : 'badge-status-failed'
                      }`}
                    >
                      {item.status}
                    </span>
                  </div>
                  <div style={{ fontSize: '12.5px', color: 'var(--text-secondary)' }}>
                    Order: <span style={{ color: 'var(--text-primary)', fontWeight: 500 }}>{item.orderId}</span> • Method:{' '}
                    <span style={{ color: 'var(--text-primary)', fontWeight: 500 }}>{item.paymentMethod}</span>
                  </div>
                  {item.failureReason && (
                    <div style={{ fontSize: '11.5px', color: 'var(--error)', marginTop: '3px', fontWeight: 500 }}>
                      Reason: {item.failureReason}
                    </div>
                  )}
                  <div style={{ fontSize: '11.5px', color: 'var(--text-muted)', marginTop: '3px' }}>
                    {item.createdAt ? new Date(item.createdAt).toLocaleString('en-IN') : 'Recent'}
                  </div>
                </div>

                <div style={{ textAlign: 'right' }}>
                  <div style={{ fontSize: '17px', fontWeight: 800, color: 'var(--text-primary)' }}>
                    {formatINR(item.amount)}
                  </div>
                  <div style={{ fontSize: '11px', color: 'var(--text-muted)' }}>INR</div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
