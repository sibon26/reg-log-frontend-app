import { useState, useEffect } from 'react';
import toast from 'react-hot-toast';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { toyService } from '../services/toyService';

const formatINR = (val) => {
  if (val === undefined || val === null) return '₹0';
  return '₹' + Number(val).toLocaleString('en-IN');
};

export default function ToyBoxDrawer({ onStartCheckout }) {
  const { user } = useAuth();
  const {
    cart,
    isCartOpen,
    setIsCartOpen,
    updateQuantity,
    removeFromCart,
    couponCode,
    setCouponCode,
    appliedCoupon,
    applyCoupon,
    cartSubtotal,
    discountAmount,
    finalCartTotal,
  } = useCart();

  const [shippingAddress, setShippingAddress] = useState('');
  const [shippingCity, setShippingCity] = useState('');
  const [shippingPincode, setShippingPincode] = useState('');
  const [shippingPhone, setShippingPhone] = useState('');
  const [giftWrap, setGiftWrap] = useState(false);
  const [giftMessage, setGiftMessage] = useState('');
  const [placingOrder, setPlacingOrder] = useState(false);

  useEffect(() => {
    if (!user) return;
    setShippingAddress((prev) => prev || user.defaultAddress || '');
    setShippingCity((prev) => prev || user.defaultCity || '');
    setShippingPincode((prev) => prev || user.defaultPincode || '');
    setShippingPhone((prev) => prev || user.mobileNumber || '');
  }, [user]);

  if (!isCartOpen) return null;

  const handleCheckout = async () => {
    if (cart.length === 0) {
      toast.error('Your Toy Box is empty!');
      return;
    }
    if (!shippingAddress.trim() || !shippingCity.trim() || !shippingPincode.trim()) {
      toast.error('Please enter your delivery address, city, and pincode');
      return;
    }

    const orderId = `ORD-${Date.now()}`;
    const toyNames = cart.map((c) => `${c.name} (x${c.quantity})`).join(', ');
    let finalAmount = finalCartTotal;

    try {
      setPlacingOrder(true);
      const orderRes = await toyService.createOrder({
        orderNumber: orderId,
        couponCode: appliedCoupon?.code || null,
        paymentMethod: 'CARD',
        shippingAddress: shippingAddress.trim(),
        shippingCity: shippingCity.trim(),
        shippingPincode: shippingPincode.trim(),
        shippingPhone: shippingPhone.trim() || user?.mobileNumber || '9999999999',
        giftWrap,
        giftMessage: giftWrap ? giftMessage.trim() : null,
        items: cart.map((c) => ({ toyId: c.id, quantity: c.quantity })),
      });
      if (orderRes.success && orderRes.data) {
        finalAmount = Number(orderRes.data.totalAmount);
      }
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Could not reserve stock for order');
      setPlacingOrder(false);
      return;
    } finally {
      setPlacingOrder(false);
    }

    setIsCartOpen(false);
    onStartCheckout({
      orderId,
      amount: finalAmount,
      currency: 'INR',
      toyName: cart.length === 1 ? cart[0].name : `${cart.length} Toy Items`,
      itemDescription: `${giftWrap ? '🎁 Gift Wrapped • ' : ''}Ship to ${shippingCity.trim()} (${shippingPincode.trim()}): ${toyNames}`,
    });
  };

  return (
    <div className="toy-cart-backdrop" onClick={() => setIsCartOpen(false)}>
      <aside className="toy-cart-drawer" onClick={(e) => e.stopPropagation()}>
        <div className="toy-cart-header">
          <h3>
            <span>🎁</span>
            <span>My Toy Box ({cart.length})</span>
          </h3>
          <button
            className="btn-close-toy-cart"
            onClick={() => setIsCartOpen(false)}
          >
            ✕
          </button>
        </div>

        <div className="toy-cart-list">
          {cart.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '48px 0', color: 'var(--text-muted)' }}>
              <div style={{ fontSize: '42px', marginBottom: '10px' }}>🧸</div>
              <div style={{ fontWeight: 700, color: 'var(--text-primary)', fontSize: '15px' }}>
                Your Toy Box is Empty
              </div>
              <div style={{ fontSize: '13px', marginTop: '4px' }}>
                Add toys from the catalog or product pages!
              </div>
            </div>
          ) : (
            <>
              {cart.map((item) => (
                <div key={item.id} className="toy-cart-item">
                  <img src={item.imageUrl} alt={item.name} className="cart-toy-thumb" />
                  <div className="cart-toy-details">
                    <div className="cart-toy-title">{item.name}</div>
                    <div className="cart-toy-age">🎯 {item.ageGroup} • {item.brand}</div>
                    <div className="cart-toy-price">
                      {formatINR(item.price)} × {item.quantity} = {formatINR(item.price * item.quantity)}
                    </div>
                    <div style={{ display: 'flex', gap: '8px', marginTop: '6px' }}>
                      <button
                        type="button"
                        className="age-btn"
                        style={{ padding: '2px 8px' }}
                        onClick={() => updateQuantity(item.id, -1)}
                      >
                        -
                      </button>
                      <span style={{ fontSize: '13px', fontWeight: 700, alignSelf: 'center' }}>
                        {item.quantity}
                      </span>
                      <button
                        type="button"
                        className="age-btn"
                        style={{ padding: '2px 8px' }}
                        onClick={() => updateQuantity(item.id, 1)}
                      >
                        +
                      </button>
                      <button
                        type="button"
                        className="age-btn"
                        style={{ padding: '2px 8px', color: 'var(--error)' }}
                        onClick={() => removeFromCart(item.id)}
                      >
                        Remove
                      </button>
                    </div>
                  </div>
                </div>
              ))}

              {/* Shipping Address & Gift Wrap Section */}
              <div className="cart-shipping-panel">
                <div className="cart-shipping-heading">🚚 Delivery Details</div>
                <input
                  type="text"
                  className="toy-coupon-input"
                  placeholder="House / Street Address *"
                  value={shippingAddress}
                  onChange={(e) => setShippingAddress(e.target.value)}
                />
                <div className="cart-shipping-grid">
                  <input
                    type="text"
                    className="toy-coupon-input"
                    placeholder="City *"
                    value={shippingCity}
                    onChange={(e) => setShippingCity(e.target.value)}
                  />
                  <input
                    type="text"
                    className="toy-coupon-input"
                    placeholder="Pincode *"
                    value={shippingPincode}
                    onChange={(e) => setShippingPincode(e.target.value)}
                  />
                </div>
                <input
                  type="text"
                  className="toy-coupon-input"
                  placeholder="Contact Phone"
                  value={shippingPhone}
                  onChange={(e) => setShippingPhone(e.target.value)}
                />

                <label className="gift-wrap-toggle">
                  <input
                    type="checkbox"
                    checked={giftWrap}
                    onChange={(e) => setGiftWrap(e.target.checked)}
                  />
                  <span>🎁 Add Free PlayWonder Gift Wrap &amp; Note</span>
                </label>

                {giftWrap && (
                  <textarea
                    className="toy-coupon-input"
                    rows="2"
                    placeholder="Write a birthday or celebration card note…"
                    value={giftMessage}
                    onChange={(e) => setGiftMessage(e.target.value)}
                  />
                )}
              </div>
            </>
          )}
        </div>

        {cart.length > 0 && (
          <div className="toy-cart-footer">
            <div className="toy-coupon-box">
              <input
                type="text"
                className="toy-coupon-input"
                placeholder="Coupon Code (PLAY10)"
                value={couponCode}
                onChange={(e) => setCouponCode(e.target.value)}
              />
              <button type="button" className="btn-toy-coupon" onClick={applyCoupon}>
                Apply
              </button>
            </div>

            <div className="toy-summary-box">
              <div className="summary-line">
                <span>Subtotal</span>
                <span>{formatINR(cartSubtotal)}</span>
              </div>
              {discountAmount > 0 && (
                <div className="summary-line" style={{ color: 'var(--success)' }}>
                  <span>{appliedCoupon?.code || 'Promo'} Discount</span>
                  <span>-{formatINR(discountAmount)}</span>
                </div>
              )}
              <div className="summary-line">
                <span>Express Delivery</span>
                <span style={{ color: 'var(--success)' }}>Free</span>
              </div>
              <div className="summary-line total">
                <span>Total Amount</span>
                <span style={{ color: 'var(--brand-navy)' }}>{formatINR(finalCartTotal)}</span>
              </div>
            </div>

            <button
              type="button"
              className="btn-toy-checkout"
              disabled={placingOrder}
              onClick={handleCheckout}
            >
              {placingOrder ? 'Reserving Toy Stock…' : '⚡ Proceed to Checkout'}
            </button>
          </div>
        )}
      </aside>
    </div>
  );
}
