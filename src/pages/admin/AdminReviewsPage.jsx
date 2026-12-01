import { useState, useEffect } from 'react';
import toast from 'react-hot-toast';
import { adminService } from '../../services/adminService';

export default function AdminReviewsPage() {
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [totalElements, setTotalElements] = useState(0);

  const loadReviews = async (targetPage = page) => {
    try {
      setLoading(true);
      const res = await adminService.getReviews({ page: targetPage, size: 15 });
      if (res.success && res.data) {
        setReviews(res.data.content || []);
        setTotalPages(res.data.totalPages || 0);
        setTotalElements(res.data.totalElements || 0);
      }
    } catch {
      toast.error('Failed to load product reviews');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadReviews(page);
  }, [page]);

  const handleDelete = async (review) => {
    if (!window.confirm(`Remove review by "${review.customerName}" on "${review.toyName}"?`)) return;
    try {
      await adminService.deleteReview(review.id);
      toast.success('Review removed & toy rating recalculated');
      loadReviews(page);
    } catch {
      toast.error('Failed to remove review');
    }
  };

  const filtered = reviews.filter((r) => {
    const q = search.toLowerCase().trim();
    if (!q) return true;
    return (
      r.toyName.toLowerCase().includes(q) ||
      r.customerName.toLowerCase().includes(q) ||
      (r.title && r.title.toLowerCase().includes(q)) ||
      r.comment.toLowerCase().includes(q)
    );
  });

  return (
    <div className="admin-panel">
      <div className="admin-toolbar">
        <div className="admin-toolbar-left">
          <div className="admin-search-wrapper">
            <span className="search-icon">🔍</span>
            <input
              type="text"
              className="admin-search-input"
              placeholder="Filter page by toy, customer, or keyword…"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
            {search && (
              <button className="search-clear-btn" onClick={() => setSearch('')}>✕</button>
            )}
          </div>
          <span style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>
            Total Reviews: <strong>{totalElements}</strong>
          </span>
        </div>

        <button type="button" className="btn-ghost" onClick={() => loadReviews(page)}>🔄 Refresh</button>
      </div>

      {loading ? (
        <div className="admin-loading-box">Loading customer reviews…</div>
      ) : filtered.length === 0 ? (
        <div className="admin-empty-table">
          <h4>No reviews to moderate</h4>
          <p>Customer toy reviews will appear here once submitted.</p>
        </div>
      ) : (
        <>
          <div className="table-responsive">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Toy Product</th>
                  <th>Customer</th>
                  <th>Rating</th>
                  <th>Title &amp; Comment</th>
                  <th>Date</th>
                  <th style={{ textAlign: 'right' }}>Moderation</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((rev) => (
                  <tr key={rev.id}>
                    <td>
                      <div className="toy-cell-title">{rev.toyName}</div>
                    </td>
                    <td>
                      <div style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text-primary)' }}>
                        {rev.customerName}
                      </div>
                      {rev.verifiedPurchase && (
                        <span className="badge-bis-ok">✓ Verified Buyer</span>
                      )}
                    </td>
                    <td>
                      <span className="rating-stars-pill">
                        {'★'.repeat(rev.rating)}{'☆'.repeat(Math.max(0, 5 - rev.rating))} ({rev.rating}/5)
                      </span>
                    </td>
                    <td style={{ fontSize: '13px', color: 'var(--text-secondary)', maxWidth: '380px', lineHeight: 1.45 }}>
                      {rev.title && (
                        <div style={{ fontWeight: 700, color: 'var(--text-primary)', marginBottom: '2px' }}>
                          {rev.title}
                        </div>
                      )}
                      {rev.comment}
                    </td>
                    <td style={{ fontSize: '12px', color: 'var(--text-muted)', whiteSpace: 'nowrap' }}>
                      {rev.createdAt ? new Date(rev.createdAt).toLocaleDateString('en-IN') : 'Recent'}
                    </td>
                    <td style={{ textAlign: 'right' }}>
                      <button
                        type="button"
                        className="btn-delete-row"
                        onClick={() => handleDelete(rev)}
                        title="Delete spam or inappropriate review"
                      >
                        🗑️ Remove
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
