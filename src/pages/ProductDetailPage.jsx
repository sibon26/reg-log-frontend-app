import { useState, useEffect } from 'react';
import { useParams, useNavigate, useLocation, Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { toyService } from '../services/toyService';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import DemoCheckout from '../components/DemoCheckout';
import ToyBoxDrawer from '../components/ToyBoxDrawer';
import ThemeToggle from '../components/ThemeToggle';
import StoreFooter from '../components/StoreFooter';
import PlayWonderMark, { PlayWonderWordmark } from '../components/PlayWonderLogo';
import './ToysHome.css';

const formatINR = (val) => {
  if (val === undefined || val === null) return '₹0';
  return '₹' + Number(val).toLocaleString('en-IN');
};

export default function ProductDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const { user, logout } = useAuth();
  const { cart, addToCart, setIsCartOpen, clearCart } = useCart();

  const [toy, setToy] = useState(null);
  const [loading, setLoading] = useState(true);

  // Reviews State
  const [reviewsData, setReviewsData] = useState(null);
  const [reviewPage, setReviewPage] = useState(0);
  const [canReview, setCanReview] = useState(false);

  // Review Form State
  const [rating, setRating] = useState(5);
  const [hoverRating, setHoverRating] = useState(0);
  const [title, setTitle] = useState('');
  const [comment, setComment] = useState('');
  const [submittingReview, setSubmittingReview] = useState(false);

  // Quick Checkout Modal
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [checkoutOrderData, setCheckoutOrderData] = useState(null);
  const [isWishlisted, setIsWishlisted] = useState(false);
  const [isAlertSet, setIsAlertSet] = useState(false);

  const loadToyAndReviews = async (pageNum = reviewPage) => {
    try {
      setLoading(true);
      const [toyRes, revRes] = await Promise.all([
        toyService.getToyById(id),
        toyService.getProductReviews(id, pageNum, 6),
      ]);
      if (toyRes.success && toyRes.data) setToy(toyRes.data);
      if (revRes.success && revRes.data) setReviewsData(revRes.data);

      try {
        const [eligRes, wishRes, alertRes] = await Promise.all([
          toyService.canReviewProduct(id),
          toyService.getWishlistIds(),
          toyService.getMyStockAlertIds(),
        ]);
        if (eligRes.success && eligRes.data) setCanReview(Boolean(eligRes.data.canReview));
        if (wishRes.success && Array.isArray(wishRes.data)) {
          setIsWishlisted(wishRes.data.includes(Number(id)));
        }
        if (alertRes.success && Array.isArray(alertRes.data)) {
          setIsAlertSet(alertRes.data.includes(Number(id)));
        }
      } catch {
        setCanReview(false);
      }
    } catch {
      toast.error('Could not load toy product details');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadToyAndReviews(reviewPage);
  }, [id, reviewPage]);

  useEffect(() => {
    if (location.hash === '#reviews' && !loading) {
      const el = document.getElementById('reviews');
      if (el) el.scrollIntoView({ behavior: 'smooth' });
    }
  }, [location.hash, loading]);

  const handleInstantBuy = async () => {
    if (!toy) return;
    if (toy.stockQuantity <= 0) {
      toast.error('This toy is currently out of stock');
      return;
    }
    const orderId = `ORD-${Date.now()}`;
    try {
      await toyService.createOrder({
        orderNumber: orderId,
        paymentMethod: 'RAZORPAY',
        items: [{ toyId: toy.id, quantity: 1 }],
      });
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Unable to reserve stock');
      return;
    }

    setCheckoutOrderData({
      orderId,
      amount: toy.price,
      currency: 'INR',
      toyName: toy.name,
      itemDescription: `Purchase: ${toy.name} (${toy.brand})`,
    });
    setCheckoutOpen(true);
  };

  const handleSubmitReview = async (e) => {
    e.preventDefault();
    if (!comment.trim()) {
      toast.error('Please write a brief review comment');
      return;
    }

    setSubmittingReview(true);
    try {
      const res = await toyService.addProductReview(id, {
        rating,
        title: title.trim() || 'Verified Buyer Review',
        comment: comment.trim(),
      });
      if (res.success) {
        toast.success(res.message || 'Review submitted!');
        setTitle('');
        setComment('');
        setReviewPage(0);
        loadToyAndReviews(0);
      }
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Only verified buyers can submit a review');
    } finally {
      setSubmittingReview(false);
    }
  };

  const totalBreakdownCount = Object.values(reviewsData?.ratingBreakdown || {}).reduce((a, b) => a + Number(b), 0);

  return (
    <div className="toys-page">
      {/* Navbar */}
      <header className="toys-nav">
        <div className="nav-brand-group" style={{ cursor: 'pointer' }} onClick={() => navigate('/home')}>
          <PlayWonderMark size={40} />
          <div>
            <span className="brand-title-main"><PlayWonderWordmark /></span>
            <span className="brand-title-sub">Curated Toys • STEM • Joyful Play</span>
          </div>
        </div>

        <div className="toys-nav-actions">
          <Link to="/home" className="btn-toy-history" style={{ textDecoration: 'none' }}>
            ← Back to Catalog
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
          <Link to="/profile" className="toy-user-pill" style={{ textDecoration: 'none' }}>
            <span className="user-avatar-dot">{user?.fullName ? user.fullName[0].toUpperCase() : 'U'}</span>
            <span>{user?.fullName || 'Explorer'}</span>
          </Link>
          <button className="btn-toy-logout" onClick={logout}>Logout</button>
        </div>
      </header>

      <main className="toys-grid-wrapper" style={{ paddingTop: '28px' }}>
        {loading ? (
          <div style={{ textAlign: 'center', padding: '80px 0', color: 'var(--text-muted)' }}>
            Loading toy specifications &amp; verified reviews…
          </div>
        ) : !toy ? (
          <div className="toys-empty-box">
            <h3>Product Not Found</h3>
            <Link to="/home" className="btn-primary" style={{ display: 'inline-block', width: 'auto', marginTop: '12px' }}>
              Return to Catalog
            </Link>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '28px' }}>
            {/* Top Product Hero Grid */}
            <section className="pdp-hero-card">
              <div className="pdp-image-wrap">
                <img src={toy.imageUrl} alt={toy.name} className="pdp-main-img" />
                {toy.featured && <span className="badge-age-top">★ Featured Toy</span>}
              </div>

              <div className="pdp-info-col">
                <div className="toy-brand-row">
                  <span className="toy-brand-name">{toy.brand} • {toy.category.replace(/_/g, ' ')}</span>
                  <span className="toy-rating-stars">
                    ⭐ {toy.rating} ({toy.reviewCount} ratings)
                  </span>
                </div>

                <h1 className="pdp-title">{toy.name}</h1>

                <div className="toy-pricing-row" style={{ marginTop: '8px', marginBottom: '16px' }}>
                  <span className="toy-price-val" style={{ fontSize: '28px' }}>{formatINR(toy.price)}</span>
                  {toy.mrp && toy.mrp > toy.price && (
                    <span className="toy-mrp-val" style={{ fontSize: '15px' }}>{formatINR(toy.mrp)}</span>
                  )}
                  {toy.mrp && toy.mrp > toy.price && (
                    <span className="toy-discount-badge">
                      {Math.round(((toy.mrp - toy.price) / toy.mrp) * 100)}% OFF
                    </span>
                  )}
                </div>

                <p className="pdp-description">{toy.description}</p>

                <div className="pdp-specs-grid">
                  <div className="pdp-spec-box">
                    <span className="spec-lbl">Target Age Group</span>
                    <span className="spec-val">🎯 {toy.ageGroup}</span>
                  </div>
                  <div className="pdp-spec-box">
                    <span className="spec-lbl">Safety Certification</span>
                    <span className="spec-val">🛡️ {toy.safetyCertification || 'BIS IS-9873'}</span>
                  </div>
                  <div className="pdp-spec-box">
                    <span className="spec-lbl">Material</span>
                    <span className="spec-val">🪵 {toy.material}</span>
                  </div>
                  <div className="pdp-spec-box">
                    <span className="spec-lbl">Availability</span>
                    <span className="spec-val" style={{ color: toy.stockQuantity > 0 ? 'var(--success)' : 'var(--error)' }}>
                      {toy.stockQuantity > 0 ? `✓ In Stock (${toy.stockQuantity} units)` : '✕ Out of Stock'}
                    </span>
                  </div>
                </div>

                <div style={{ display: 'flex', gap: '10px', marginTop: '20px', flexWrap: 'wrap' }}>
                  {toy.stockQuantity <= 0 ? (
                    <button
                      type="button"
                      className={`btn-notify-me ${isAlertSet ? 'active' : ''}`}
                      style={{ flex: 1, padding: '12px 18px', fontSize: '14px' }}
                      onClick={async () => {
                        try {
                          const res = await toyService.toggleStockAlert(toy.id);
                          if (res.success && res.data) {
                            setIsAlertSet(Boolean(res.data.subscribed));
                            toast.success(res.data.subscribed ? 'Restock alert enabled 🔔' : 'Restock alert removed');
                          }
                        } catch {
                          toast.error('Please sign in to set restock alerts');
                        }
                      }}
                    >
                      {isAlertSet ? '🔔 Restock Alert Set (See Profile)' : '🔔 Notify Me When Back in Stock'}
                    </button>
                  ) : (
                    <>
                      <button
                        type="button"
                        className="btn-buy-toy-instant"
                        style={{ flex: 1, padding: '12px 18px', fontSize: '14.5px' }}
                        onClick={() => addToCart(toy)}
                      >
                        🎁 + Add to Toy Box
                      </button>
                      <button
                        type="button"
                        className="btn-add-toy-cart"
                        style={{ padding: '12px 18px', fontSize: '14px' }}
                        onClick={handleInstantBuy}
                      >
                        ⚡ Instant Buy ({formatINR(toy.price)})
                      </button>
                    </>
                  )}
                  <button
                    type="button"
                    className={`btn-pdp-wishlist ${isWishlisted ? 'active' : ''}`}
                    onClick={async () => {
                      try {
                        const res = await toyService.toggleWishlistItem(toy.id);
                        if (res.success && res.data) {
                          setIsWishlisted(Boolean(res.data.wishlisted));
                          toast.success(res.data.wishlisted ? 'Saved to wishlist ❤️' : 'Removed from wishlist');
                        }
                      } catch {
                        toast.error('Please sign in to save wishlist items');
                      }
                    }}
                  >
                    {isWishlisted ? '❤️ Saved in Wishlist' : '🤍 Save to Wishlist'}
                  </button>
                </div>
              </div>
            </section>

            {/* Verified Buyer Ratings & Reviews Section */}
            <section id="reviews" className="pdp-reviews-card">
              <h2 className="pdp-section-heading">Verified Buyer Ratings &amp; Reviews</h2>

              <div className="pdp-reviews-grid">
                {/* Left: Average + 5-to-1 Distribution Breakdown */}
                <div className="pdp-rating-summary">
                  <div className="pdp-avg-score">
                    <span className="avg-big-num">{reviewsData?.averageRating || toy.rating}</span>
                    <div>
                      <div style={{ color: 'var(--warning)', fontSize: '18px' }}>★★★★★</div>
                      <div style={{ fontSize: '12.5px', color: 'var(--text-secondary)' }}>
                        Based on {totalBreakdownCount > 0 ? totalBreakdownCount : toy.reviewCount} reviews
                      </div>
                    </div>
                  </div>

                  <div className="pdp-dist-list">
                    {[5, 4, 3, 2, 1].map((star) => {
                      const count = Number(reviewsData?.ratingBreakdown?.[star] || 0);
                      const pct = totalBreakdownCount > 0 ? Math.round((count / totalBreakdownCount) * 100) : 0;
                      return (
                        <div key={star} className="pdp-dist-row">
                          <span className="dist-star-lbl">{star} ★</span>
                          <div className="dist-bar-track">
                            <div className="dist-bar-fill" style={{ width: `${pct}%` }} />
                          </div>
                          <span className="dist-pct-lbl">{count}</span>
                        </div>
                      );
                    })}
                  </div>

                  {/* Verified Buyer Review Submission Form */}
                  <div className="pdp-write-review-box">
                    <h3 style={{ fontSize: '15px', fontWeight: 700, marginBottom: '8px' }}>
                      Write a Customer Review
                    </h3>
                    {canReview ? (
                      <form onSubmit={handleSubmitReview} style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                          <span style={{ fontSize: '12.5px', color: 'var(--text-secondary)', fontWeight: 600 }}>Your Rating:</span>
                          {[1, 2, 3, 4, 5].map((s) => (
                            <button
                              key={s}
                              type="button"
                              onClick={() => setRating(s)}
                              onMouseEnter={() => setHoverRating(s)}
                              onMouseLeave={() => setHoverRating(0)}
                              style={{
                                background: 'none',
                                border: 'none',
                                fontSize: '22px',
                                cursor: 'pointer',
                                color: s <= (hoverRating || rating) ? 'var(--warning)' : 'var(--border-strong)',
                                padding: '0 2px',
                              }}
                            >
                              ★
                            </button>
                          ))}
                        </div>

                        <input
                          type="text"
                          className="toy-coupon-input"
                          placeholder="Review headline (e.g. Durable and fun!)"
                          value={title}
                          onChange={(e) => setTitle(e.target.value)}
                        />
                        <textarea
                          className="toy-coupon-input"
                          rows="3"
                          required
                          placeholder="Share your experience with build quality, safety, and play value…"
                          value={comment}
                          onChange={(e) => setComment(e.target.value)}
                        />
                        <button type="submit" className="btn-primary" disabled={submittingReview}>
                          {submittingReview ? 'Submitting…' : 'Submit Verified Review'}
                        </button>
                      </form>
                    ) : (
                      <div className="simulation-notice" style={{ margin: 0, display: 'block', lineHeight: 1.5 }}>
                        <strong>Verified Buyers Only:</strong> Purchase this toy to unlock the verified buyer rating form.
                      </div>
                    )}
                  </div>
                </div>

                {/* Right: Paginated Customer Reviews */}
                <div className="pdp-review-list-col">
                  {(reviewsData?.reviews?.content || []).length === 0 ? (
                    <div className="toys-empty-box" style={{ margin: 0 }}>
                      <h4>No Written Reviews Yet</h4>
                      <p style={{ color: 'var(--text-secondary)', fontSize: '13px' }}>
                        Be the first verified buyer to review this toy!
                      </p>
                    </div>
                  ) : (
                    <>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                        {reviewsData.reviews.content.map((rev) => (
                          <article key={rev.id} className="pdp-review-item">
                            <div className="rev-item-top">
                              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                                <span style={{ color: 'var(--warning)', fontWeight: 700, fontSize: '13px' }}>
                                  {'★'.repeat(rev.rating)}{'☆'.repeat(5 - rev.rating)}
                                </span>
                                <strong style={{ fontSize: '14px', color: 'var(--text-primary)' }}>
                                  {rev.title || 'Customer Review'}
                                </strong>
                              </div>
                              {rev.verifiedPurchase && (
                                <span className="badge-verified-buyer">✓ Verified Buyer</span>
                              )}
                            </div>

                            <p className="rev-item-body">{rev.comment}</p>

                            <div className="rev-item-footer">
                              <span>By <strong>{rev.customerName}</strong></span>
                              <span>
                                {rev.createdAt ? new Date(rev.createdAt).toLocaleDateString('en-IN') : 'Recent'}
                              </span>
                            </div>
                          </article>
                        ))}
                      </div>

                      {reviewsData.reviews.totalPages > 1 && (
                        <div className="pdp-rev-pagination">
                          <button
                            type="button"
                            className="btn-ghost"
                            disabled={reviewPage === 0}
                            onClick={() => setReviewPage((p) => Math.max(0, p - 1))}
                          >
                            ← Previous
                          </button>
                          <span style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>
                            Page {reviewPage + 1} of {reviewsData.reviews.totalPages}
                          </span>
                          <button
                            type="button"
                            className="btn-ghost"
                            disabled={reviewPage + 1 >= reviewsData.reviews.totalPages}
                            onClick={() => setReviewPage((p) => p + 1)}
                          >
                            Next →
                          </button>
                        </div>
                      )}
                    </>
                  )}
                </div>
              </div>
            </section>
          </div>
        )}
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
        onPaymentSuccess={() => {
          clearCart();
          loadToyAndReviews(0);
        }}
      />

      <StoreFooter />
    </div>
  );
}
