import { useState, useEffect } from 'react';
import toast from 'react-hot-toast';
import { adminService } from '../../services/adminService';

const formatINR = (val) => {
  if (val === undefined || val === null) return '₹0';
  return '₹' + Number(val).toLocaleString('en-IN');
};

const ORDER_STATUSES = [
  'ALL',
  'PENDING',
  'CONFIRMED',
  'PACKED',
  'SHIPPED',
  'DELIVERED',
  'CANCELLED',
  'REFUNDED',
];

export default function AdminOrdersPage() {
  const [orders, setOrders] = useState([]);
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [totalElements, setTotalElements] = useState(0);
  const [loading, setLoading] = useState(true);
  const [selectedOrder, setSelectedOrder] = useState(null);

  const loadOrders = async (targetPage = page, targetStatus = statusFilter) => {
    try {
      setLoading(true);
      const res = await adminService.getOrders({ status: targetStatus, page: targetPage, size: 8 });
      if (res.success && res.data) {
        setOrders(res.data.content || []);
        setTotalPages(res.data.totalPages || 0);
        setTotalElements(res.data.totalElements || 0);
      }
    } catch {
      toast.error('Failed to load orders');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadOrders(page, statusFilter);
  }, [page, statusFilter]);

  const handleStatusChange = async (order, nextStatus) => {
    try {
      const res = await adminService.updateOrderStatus(order.id, nextStatus);
      if (res.success && res.data) {
        setOrders((prev) => prev.map((o) => (o.id === order.id ? res.data : o)));
        if (selectedOrder?.id === order.id) setSelectedOrder(res.data);

        if (nextStatus === 'CANCELLED' && order.status !== 'CANCELLED') {
          toast.success(`Order ${order.orderNumber} cancelled & toy stock restored!`);
        } else {
          toast.success(`Order ${order.orderNumber} marked as ${nextStatus}`);
        }
      }
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Failed to update order status');
    }
  };

  const openOrderDetails = async (orderId) => {
    try {
      const res = await adminService.getOrderById(orderId);
      if (res.success && res.data) {
        setSelectedOrder(res.data);
      }
    } catch {
      toast.error('Could not load order details');
    }
  };

  return (
    <div className="admin-panel">
      {/* Status Tabs */}
      <div className="admin-status-tabs">
        {ORDER_STATUSES.map((st) => (
          <button
            key={st}
            type="button"
            className={`admin-tab-pill ${statusFilter === st ? 'active' : ''}`}
            onClick={() => { setStatusFilter(st); setPage(0); }}
          >
            {st}
          </button>
        ))}
      </div>

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', margin: '14px 0' }}>
        <span style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>
          Showing <strong>{orders.length}</strong> of <strong>{totalElements}</strong> orders
        </span>
        <button type="button" className="btn-ghost" onClick={() => loadOrders(page, statusFilter)}>
          🔄 Refresh Orders
        </button>
      </div>

      {loading ? (
        <div className="admin-loading-box">Loading orders…</div>
      ) : orders.length === 0 ? (
        <div className="admin-empty-table">
          <h4>No orders found in {statusFilter}</h4>
          <p>Switch status tab or place a test checkout from the storefront.</p>
        </div>
      ) : (
        <>
          <div className="table-responsive">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Order #</th>
                  <th>Customer</th>
                  <th>Shipping</th>
                  <th>Total</th>
                  <th>Payment</th>
                  <th>Update Status</th>
                  <th style={{ textAlign: 'right' }}>Details</th>
                </tr>
              </thead>
              <tbody>
                {orders.map((order) => (
                  <tr key={order.id}>
                    <td>
                      <span style={{ fontFamily: 'monospace', fontWeight: 700, color: 'var(--brand-navy)' }}>
                        {order.orderNumber}
                      </span>
                      <div style={{ fontSize: '11px', color: 'var(--text-muted)' }}>
                        {order.createdAt ? new Date(order.createdAt).toLocaleDateString('en-IN') : 'Recent'}
                      </div>
                    </td>
                    <td>
                      <div className="toy-cell-title">{order.customerName}</div>
                      <div className="toy-cell-brand">{order.customerEmail}</div>
                    </td>
                    <td style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>
                      {order.shippingCity || 'India'} {order.shippingPincode ? `(${order.shippingPincode})` : ''}
                    </td>
                    <td>
                      <div className="price-tag">{formatINR(order.totalAmount)}</div>
                      {order.couponCode && (
                        <div style={{ fontSize: '11px', color: 'var(--success)' }}>🎟️ {order.couponCode}</div>
                      )}
                    </td>
                    <td>
                      <span className={`order-badge pay-${(order.paymentStatus || 'PENDING').toLowerCase()}`}>
                        {order.paymentStatus}
                      </span>
                    </td>
                    <td>
                      <select
                        className="admin-cat-select"
                        style={{ padding: '5px 8px', fontSize: '12px', fontWeight: 600 }}
                        value={order.status}
                        onChange={(e) => handleStatusChange(order, e.target.value)}
                      >
                        {ORDER_STATUSES.filter((s) => s !== 'ALL').map((st) => (
                          <option key={st} value={st}>{st}</option>
                        ))}
                      </select>
                    </td>
                    <td style={{ textAlign: 'right' }}>
                      <button
                        type="button"
                        className="btn-edit-row"
                        onClick={() => openOrderDetails(order.id)}
                      >
                        👁️ View
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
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

      {/* Order Details Modal */}
      {selectedOrder && (
        <div className="modal-overlay" onClick={(e) => e.target === e.currentTarget && setSelectedOrder(null)}>
          <div className="modal-card admin-modal-card" style={{ maxWidth: '640px', maxHeight: '90vh', overflowY: 'auto' }}>
            <button className="modal-close" onClick={() => setSelectedOrder(null)}>✕</button>
            <h2 className="modal-title" style={{ textAlign: 'left', marginBottom: '4px' }}>
              Order {selectedOrder.orderNumber}
            </h2>
            <p className="modal-subtitle" style={{ textAlign: 'left', marginBottom: '16px' }}>
              Placed by {selectedOrder.customerName} ({selectedOrder.customerEmail})
            </p>

            <div className="order-detail-grid">
              <div className="order-detail-box">
                <div className="detail-box-lbl">Shipping Information</div>
                <div style={{ fontSize: '13px', color: 'var(--text-primary)', lineHeight: 1.5 }}>
                  <div><strong>{selectedOrder.customerName}</strong></div>
                  <div>{selectedOrder.shippingAddress}</div>
                  <div>{selectedOrder.shippingCity} - {selectedOrder.shippingPincode}</div>
                  <div>📞 {selectedOrder.shippingPhone}</div>
                </div>
              </div>
              <div className="order-detail-box">
                <div className="detail-box-lbl">Fulfillment & Payment</div>
                <div style={{ fontSize: '13px', display: 'flex', flexDirection: 'column', gap: '6px' }}>
                  <div>Status: <span className={`order-badge status-${selectedOrder.status.toLowerCase()}`}>{selectedOrder.status}</span></div>
                  <div>Payment: <span className={`order-badge pay-${(selectedOrder.paymentStatus || 'PENDING').toLowerCase()}`}>{selectedOrder.paymentStatus}</span> ({selectedOrder.paymentMethod})</div>
                  {selectedOrder.couponCode && <div>Coupon: <strong>{selectedOrder.couponCode}</strong></div>}
                </div>
              </div>
            </div>

            <div style={{ marginTop: '16px' }}>
              <div className="detail-box-lbl" style={{ marginBottom: '8px' }}>Order Items</div>
              <div className="table-responsive" style={{ border: '1px solid var(--border-subtle)', borderRadius: 'var(--radius-sm)' }}>
                <table className="admin-table">
                  <thead>
                    <tr>
                      <th>Toy</th>
                      <th>Qty</th>
                      <th>Unit Price</th>
                      <th style={{ textAlign: 'right' }}>Subtotal</th>
                    </tr>
                  </thead>
                  <tbody>
                    {(selectedOrder.items || []).map((item) => (
                      <tr key={item.id}>
                        <td>
                          <div className="toy-cell-title">{item.toyName}</div>
                          <div className="toy-cell-brand">{item.brand}</div>
                        </td>
                        <td>{item.quantity}</td>
                        <td>{formatINR(item.unitPrice)}</td>
                        <td style={{ textAlign: 'right', fontWeight: 700 }}>{formatINR(item.lineTotal)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            <div className="order-totals-footer">
              <div>Subtotal: <strong>{formatINR(selectedOrder.subtotal)}</strong></div>
              {Number(selectedOrder.discountAmount) > 0 && (
                <div style={{ color: 'var(--success)' }}>Discount: -{formatINR(selectedOrder.discountAmount)}</div>
              )}
              <div style={{ fontSize: '16px', fontWeight: 800, color: 'var(--brand-navy)' }}>
                Grand Total: {formatINR(selectedOrder.totalAmount)}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
