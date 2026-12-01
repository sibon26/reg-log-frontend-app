import { useState, useEffect } from 'react';
import toast from 'react-hot-toast';
import { paymentService } from '../services/paymentService';
import './PaymentModal.css';

const formatINR = (val) => {
  if (val === undefined || val === null) return '₹0';
  return '₹' + Number(val).toLocaleString('en-IN');
};

export default function DemoCheckout({ isOpen, onClose, orderData, onPaymentSuccess }) {
  const [loading, setLoading] = useState(false);
  const [initiating, setInitiating] = useState(true);
  const [rzpOrder, setRzpOrder] = useState(null);
  const [receipt, setReceipt] = useState(null);

  // Razorpay-Style Demo Simulator fields (when keys aren't in backend/.env)
  const [activeTab, setActiveTab] = useState('UPI');
  const [upiId, setUpiId] = useState('success@razorpay');
  const [cardNumber, setCardNumber] = useState('4111 1111 1111 1111');
  const [cardHolder, setCardHolder] = useState('Demo Customer');
  const [expiry, setExpiry] = useState('12/28');
  const [cvv, setCvv] = useState('123');
  const [selectedBank, setSelectedBank] = useState('HDFC Bank');

  useEffect(() => {
    if (!isOpen || !orderData) return;

    let isMounted = true;
    setInitiating(true);
    setReceipt(null);
    setRzpOrder(null);

    const initOrder = async () => {
      try {
        const payload = {
          orderId: orderData.orderId || `ORD-${Date.now()}`,
          amount: orderData.amount,
          currency: 'INR',
          itemDescription: orderData.itemDescription || orderData.toyName || 'PlayWonder Toys Purchase',
        };

        const res = await paymentService.createRazorpayOrder(payload);
        if (isMounted) {
          if (res.success && res.data) {
            setRzpOrder(res.data);
          } else {
            toast.error(res.message || 'Failed to initialize Razorpay checkout');
          }
        }
      } catch (err) {
        if (isMounted) {
          toast.error(err?.response?.data?.message || 'Error initializing checkout');
        }
      } finally {
        if (isMounted) setInitiating(false);
      }
    };

    initOrder();

    return () => {
      isMounted = false;
    };
  }, [isOpen, orderData]);

  if (!isOpen) return null;

  const ensureRazorpayScript = () => {
    if (window.Razorpay) return Promise.resolve(true);
    return new Promise((resolve) => {
      const script = document.createElement('script');
      script.src = 'https://checkout.razorpay.com/v1/checkout.js';
      script.onload = () => resolve(true);
      script.onerror = () => resolve(false);
      document.body.appendChild(script);
    });
  };

  // Branch 1: Launch Real Razorpay Test Mode Popup
  const handleOpenLiveRazorpay = async () => {
    if (!rzpOrder?.configured || !rzpOrder?.razorpayOrderId) return;

    setLoading(true);
    const loaded = await ensureRazorpayScript();
    if (!loaded || !window.Razorpay) {
      setLoading(false);
      toast.error('Could not load Razorpay Checkout script. Check internet connection.');
      return;
    }

    const options = {
      key: rzpOrder.keyId,
      amount: rzpOrder.amountInPaise,
      currency: rzpOrder.currency || 'INR',
      name: 'PlayWonder Toys India',
      description: rzpOrder.description || 'Toy Store Order',
      order_id: rzpOrder.razorpayOrderId,
      prefill: {
        name: rzpOrder.customerName || 'Demo Customer',
        email: rzpOrder.customerEmail || 'user@playwonder.com',
        contact: rzpOrder.customerPhone || '8888888888',
      },
      notes: { store_order_id: rzpOrder.orderId },
      theme: { color: '#1E3A8A' },
      handler: async function (response) {
        try {
          const verifyRes = await paymentService.verifyRazorpayPayment({
            razorpayOrderId: response.razorpay_order_id,
            razorpayPaymentId: response.razorpay_payment_id,
            razorpaySignature: response.razorpay_signature,
            orderId: rzpOrder.orderId,
            paymentMethod: 'RAZORPAY',
          });
          if (verifyRes.success && verifyRes.data) {
            setReceipt(verifyRes.data);
            toast.success('Razorpay payment verified successfully!');
            if (onPaymentSuccess) onPaymentSuccess(verifyRes.data);
          } else {
            toast.error(verifyRes.message || 'Verification failed');
          }
        } catch (err) {
          toast.error(err?.response?.data?.message || 'Payment verification failed');
        } finally {
          setLoading(false);
        }
      },
      modal: {
        ondismiss: function () {
          setLoading(false);
          toast('Razorpay checkout closed');
        },
      },
    };

    const rzp = new window.Razorpay(options);
    rzp.on('payment.failed', async function (failResp) {
      const reason = failResp?.error?.description || 'Payment failed in Razorpay Test Mode';
      try {
        const failRes = await paymentService.recordRazorpayFailure({
          razorpayOrderId: rzpOrder.razorpayOrderId,
          razorpayPaymentId: failResp?.error?.metadata?.payment_id || '',
          orderId: rzpOrder.orderId,
          failureReason: reason,
        });
        if (failRes.success && failRes.data) setReceipt(failRes.data);
      } catch {
        // Ignore logging error
      }
      toast.error(reason);
      setLoading(false);
    });

    rzp.open();
  };

  // Branch 2: Razorpay-Style Demo Simulator (Automatic when keys aren't set)
  const handleDemoRazorpayAction = async (forceStatus) => {
    if (!rzpOrder?.razorpayOrderId) return;

    const shouldFail =
      forceStatus === 'FAILED' ||
      (activeTab === 'UPI' && upiId.trim().toLowerCase() === 'failure@razorpay');

    setLoading(true);
    try {
      await new Promise((r) => setTimeout(r, 650));

      if (shouldFail) {
        const reason =
          activeTab === 'UPI' && upiId.trim().toLowerCase() === 'failure@razorpay'
            ? 'UPI mandate declined by bank (failure@razorpay)'
            : 'Bank declined transaction in Razorpay Demo Mode';

        const failRes = await paymentService.recordRazorpayFailure({
          razorpayOrderId: rzpOrder.razorpayOrderId,
          orderId: rzpOrder.orderId,
          paymentMethod: activeTab,
          failureReason: reason,
        });
        if (failRes.success && failRes.data) {
          setReceipt(failRes.data);
        }
        toast.error(reason);
      } else {
        const verifyRes = await paymentService.verifyRazorpayPayment({
          razorpayOrderId: rzpOrder.razorpayOrderId,
          orderId: rzpOrder.orderId,
          paymentMethod: activeTab,
        });
        if (verifyRes.success && verifyRes.data) {
          setReceipt(verifyRes.data);
          toast.success('Razorpay Demo payment verified!');
          if (onPaymentSuccess) onPaymentSuccess(verifyRes.data);
        } else {
          toast.error(verifyRes.message || 'Verification failed');
        }
      }
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Error processing demo Razorpay checkout');
    } finally {
      setLoading(false);
    }
  };

  const isLiveTest = Boolean(rzpOrder?.configured);

  return (
    <div className="payment-modal-backdrop" onClick={onClose}>
      <div className="payment-modal-card" onClick={(e) => e.stopPropagation()}>
        {/* Header */}
        <div className="payment-modal-header">
          <div className="modal-header-left">
            <span className="gateway-badge">
              {isLiveTest ? 'Razorpay Live Test' : 'Razorpay Demo Mode'}
            </span>
            <h3 className="gateway-title">PlayWonder Checkout</h3>
          </div>
          <button className="btn-close-modal" onClick={onClose} title="Close">
            ✕
          </button>
        </div>

        {/* Amount Banner */}
        <div className="payment-amount-banner">
          <div>
            <div className="banner-item-name">
              {orderData?.toyName || orderData?.itemDescription || 'Toy Purchase'}
            </div>
            <div className="banner-order-id">
              Order: {rzpOrder?.orderId || orderData?.orderId}
              {rzpOrder?.razorpayOrderId && ` • ${rzpOrder.razorpayOrderId}`}
            </div>
          </div>
          <div className="banner-amount-value">
            {formatINR(orderData?.amount)}
          </div>
        </div>

        {/* Receipt vs Checkout */}
        {receipt ? (
          <div className="payment-receipt-view">
            <div
              className={`receipt-icon-circle ${
                receipt.status === 'SUCCESS' ? 'receipt-icon-success' : 'receipt-icon-failed'
              }`}
            >
              {receipt.status === 'SUCCESS' ? '✓' : '✕'}
            </div>

            <h4 className="receipt-title">
              {receipt.status === 'SUCCESS' ? 'Payment Verified' : 'Payment Failed'}
            </h4>
            <p className="receipt-subtitle">
              {receipt.status === 'SUCCESS'
                ? 'Payment authorized and verified via HMAC-SHA256 signature.'
                : receipt.failureReason || 'The payment was declined or cancelled.'}
            </p>

            <div className="receipt-details-table">
              <div className="receipt-detail-row">
                <span className="detail-label">Status</span>
                <span className={`badge-status ${receipt.status === 'SUCCESS' ? 'badge-status-success' : 'badge-status-failed'}`}>
                  {receipt.status}
                </span>
              </div>
              <div className="receipt-detail-row">
                <span className="detail-label">Razorpay Payment ID</span>
                <span className="detail-val-mono">{receipt.razorpayPaymentId || receipt.transactionId}</span>
              </div>
              <div className="receipt-detail-row">
                <span className="detail-label">Razorpay Order ID</span>
                <span className="detail-val-mono">{receipt.razorpayOrderId || rzpOrder?.razorpayOrderId}</span>
              </div>
              <div className="receipt-detail-row">
                <span className="detail-label">Store Order ID</span>
                <span className="detail-val">{receipt.orderId}</span>
              </div>
              <div className="receipt-detail-row">
                <span className="detail-label">Method</span>
                <span className="detail-val">{receipt.paymentMethod}</span>
              </div>
              <div className="receipt-detail-row">
                <span className="detail-label">Amount</span>
                <span className="detail-val" style={{ color: 'var(--brand-navy)' }}>
                  {formatINR(receipt.amount)}
                </span>
              </div>
            </div>

            <div style={{ display: 'flex', gap: '10px' }}>
              <button className="btn-primary" style={{ flex: 1 }} onClick={onClose}>
                Back to Store
              </button>
              {receipt.status === 'FAILED' && (
                <button className="btn-ghost" style={{ flex: 1 }} onClick={() => setReceipt(null)}>
                  Retry Payment
                </button>
              )}
            </div>
          </div>
        ) : initiating ? (
          <div style={{ textAlign: 'center', padding: '44px 24px', color: 'var(--text-secondary)' }}>
            Creating Razorpay order session…
          </div>
        ) : isLiveTest ? (
          /* ── MODE A: REAL RAZORPAY TEST MODE POPUP LAUNCHER ── */
          <div className="payment-tab-body">
            <div className="receipt-details-table" style={{ marginBottom: '16px' }}>
              <div className="receipt-detail-row">
                <span className="detail-label">Razorpay Order ID</span>
                <span className="detail-val-mono">{rzpOrder.razorpayOrderId}</span>
              </div>
              <div className="receipt-detail-row">
                <span className="detail-label">Customer</span>
                <span className="detail-val">{rzpOrder.customerName} ({rzpOrder.customerEmail})</span>
              </div>
              <div className="receipt-detail-row">
                <span className="detail-label">Payable Amount</span>
                <span className="detail-val" style={{ color: 'var(--brand-navy)' }}>{formatINR(rzpOrder.amount)}</span>
              </div>
            </div>

            <div className="simulation-notice" style={{ display: 'block', lineHeight: 1.55 }}>
              <div><strong>Official Razorpay Test Mode Active:</strong></div>
              <div style={{ fontSize: '11.5px', marginTop: '4px' }}>
                • <strong>Test UPI:</strong> <code>success@razorpay</code> (pass) or <code>failure@razorpay</code> (fail)<br />
                • <strong>Test Cards / Netbanking:</strong> Select any preset inside the Razorpay popup
              </div>
            </div>

            <button
              type="button"
              className="btn-primary"
              style={{ width: '100%', padding: '12px 16px', fontSize: '14px' }}
              disabled={loading}
              onClick={handleOpenLiveRazorpay}
            >
              {loading ? 'Opening Razorpay Checkout…' : `Pay ${formatINR(rzpOrder.amount)} with Razorpay →`}
            </button>
          </div>
        ) : (
          /* ── MODE B: RAZORPAY-STYLE DEMO SIMULATOR (KEY-FREE) ── */
          <>
            <div className="payment-method-tabs">
              <button
                type="button"
                className={`payment-tab-btn ${activeTab === 'UPI' ? 'active' : ''}`}
                onClick={() => setActiveTab('UPI')}
              >
                UPI / QR
              </button>
              <button
                type="button"
                className={`payment-tab-btn ${activeTab === 'CARD' ? 'active' : ''}`}
                onClick={() => setActiveTab('CARD')}
              >
                Card
              </button>
              <button
                type="button"
                className={`payment-tab-btn ${activeTab === 'NET_BANKING' ? 'active' : ''}`}
                onClick={() => setActiveTab('NET_BANKING')}
              >
                Netbanking
              </button>
            </div>

            <div className="payment-tab-body">
              {activeTab === 'UPI' && (
                <div>
                  <div className="upi-sim-box">
                    <div style={{ fontWeight: 700, color: 'var(--text-primary)', fontSize: '14px' }}>
                      Razorpay Test UPI Simulator
                    </div>
                    <div style={{ fontSize: '12px', color: 'var(--text-secondary)', marginTop: '3px' }}>
                      Click a quick-fill handle or enter any UPI ID
                    </div>
                    <div className="upi-app-icons">
                      <button
                        type="button"
                        className={`upi-pill-btn ${upiId === 'success@razorpay' ? 'active' : ''}`}
                        onClick={() => setUpiId('success@razorpay')}
                      >
                        ✓ success@razorpay
                      </button>
                      <button
                        type="button"
                        className={`upi-pill-btn ${upiId === 'failure@razorpay' ? 'active' : ''}`}
                        onClick={() => setUpiId('failure@razorpay')}
                      >
                        ✕ failure@razorpay
                      </button>
                    </div>
                  </div>
                  <div className="form-group-payment">
                    <label>UPI ID / VPA</label>
                    <input
                      type="text"
                      className="payment-input"
                      value={upiId}
                      onChange={(e) => setUpiId(e.target.value)}
                      placeholder="success@razorpay"
                    />
                  </div>
                </div>
              )}

              {activeTab === 'CARD' && (
                <div>
                  <div className="form-group-payment">
                    <label>Card Number (Razorpay Test Visa)</label>
                    <input
                      type="text"
                      className="payment-input"
                      value={cardNumber}
                      onChange={(e) => setCardNumber(e.target.value)}
                    />
                  </div>
                  <div className="payment-row-split">
                    <div className="form-group-payment">
                      <label>Expiry</label>
                      <input
                        type="text"
                        className="payment-input"
                        value={expiry}
                        onChange={(e) => setExpiry(e.target.value)}
                      />
                    </div>
                    <div className="form-group-payment">
                      <label>CVV</label>
                      <input
                        type="password"
                        className="payment-input"
                        maxLength={4}
                        value={cvv}
                        onChange={(e) => setCvv(e.target.value)}
                      />
                    </div>
                  </div>
                  <div className="form-group-payment">
                    <label>Cardholder Name</label>
                    <input
                      type="text"
                      className="payment-input"
                      value={cardHolder}
                      onChange={(e) => setCardHolder(e.target.value)}
                    />
                  </div>
                </div>
              )}

              {activeTab === 'NET_BANKING' && (
                <div>
                  <div className="form-group-payment">
                    <label>Select Indian Bank</label>
                    <select
                      className="payment-input"
                      value={selectedBank}
                      onChange={(e) => setSelectedBank(e.target.value)}
                    >
                      <option value="HDFC Bank">HDFC Bank</option>
                      <option value="ICICI Bank">ICICI Bank</option>
                      <option value="State Bank of India">State Bank of India (SBI)</option>
                      <option value="Axis Bank">Axis Bank</option>
                      <option value="Kotak Mahindra Bank">Kotak Mahindra Bank</option>
                    </select>
                  </div>
                </div>
              )}

              <div className="simulation-buttons-grid">
                <button
                  type="button"
                  className="btn-sim-success"
                  disabled={loading}
                  onClick={() => handleDemoRazorpayAction('AUTO')}
                >
                  {loading ? 'Processing…' : `✓ Pay ${formatINR(rzpOrder?.amount || orderData?.amount)}`}
                </button>
                <button
                  type="button"
                  className="btn-sim-fail"
                  disabled={loading}
                  onClick={() => handleDemoRazorpayAction('FAILED')}
                >
                  {loading ? 'Processing…' : '✕ Simulate Decline'}
                </button>
              </div>

              <div className="hybrid-mode-hint">
                Running in <strong>Key-Free Razorpay Demo Mode</strong>. Add <code>RAZORPAY_KEY_ID</code> &amp;{' '}
                <code>RAZORPAY_KEY_SECRET</code> to <code>backend/.env</code> anytime to switch automatically to Live Sandbox.
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
