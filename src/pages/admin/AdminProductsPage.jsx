import { useState, useEffect } from 'react';
import toast from 'react-hot-toast';
import { adminService } from '../../services/adminService';

const formatINR = (val) => {
  if (val === undefined || val === null) return '₹0';
  return '₹' + Number(val).toLocaleString('en-IN');
};

const CATEGORIES = [
  { value: 'STEM_ROBOTICS', label: 'STEM & Robotics' },
  { value: 'ACTION_FIGURES', label: 'Action Figures & Collectibles' },
  { value: 'PLUSH', label: 'Plush & Soft Toys' },
  { value: 'BUILDING_BLOCKS', label: 'Building Blocks & Construction' },
  { value: 'BOARD_GAMES', label: 'Board Games & Puzzles' },
  { value: 'RC_VEHICLES', label: 'RC Vehicles & Die-Cast' },
  { value: 'ARTS_CRAFTS', label: 'Arts & Crafts' },
  { value: 'DOLLS_PRETEND', label: 'Dolls & Pretend Play' },
  { value: 'OUTDOOR_SPORTS', label: 'Outdoor & Sports Toys' },
  { value: 'BABY_SENSORY', label: 'Baby & Toddler Sensory' },
  { value: 'EDUCATIONAL', label: 'Educational Classics' },
];

const AGE_GROUPS = ['0-2 Years', '3-5 Years', '6-8 Years', '9-12 Years', '12+ Years'];

const INITIAL_FORM = {
  name: '',
  brand: '',
  category: 'STEM_ROBOTICS',
  ageGroup: '6-8 Years',
  material: 'Durable ABS Plastic',
  price: '',
  mrp: '',
  discountPrice: '',
  stockQuantity: '50',
  imageUrl: '',
  description: '',
  safetyCertified: true,
  safetyCertification: 'BIS IS-9873 / ASTM F963',
  featured: false,
  rating: 4.8,
  reviewCount: 50,
};

export default function AdminProductsPage() {
  const [toys, setToys] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [ageFilter, setAgeFilter] = useState('all');
  const [lowStockOnly, setLowStockOnly] = useState(false);

  // Pagination
  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [totalElements, setTotalElements] = useState(0);

  const [inlineStock, setInlineStock] = useState({});
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingToyId, setEditingToyId] = useState(null);
  const [formData, setFormData] = useState(INITIAL_FORM);
  const [submitting, setSubmitting] = useState(false);

  const loadToys = async (targetPage = page) => {
    try {
      setLoading(true);
      const res = await adminService.getProducts({
        category: categoryFilter,
        ageGroup: ageFilter,
        lowStockOnly,
        search: searchTerm,
        page: targetPage,
        size: 15,
      });
      if (res.success && res.data) {
        const list = res.data.content || [];
        setToys(list);
        setTotalPages(res.data.totalPages || 0);
        setTotalElements(res.data.totalElements || 0);
        const stockMap = {};
        list.forEach((t) => { stockMap[t.id] = t.stockQuantity; });
        setInlineStock(stockMap);
      }
    } catch {
      toast.error('Failed to load toy inventory');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const timer = setTimeout(() => {
      loadToys(page);
    }, 180);
    return () => clearTimeout(timer);
  }, [page, categoryFilter, ageFilter, lowStockOnly, searchTerm]);

  const handleOpenCreate = () => {
    setEditingToyId(null);
    setFormData(INITIAL_FORM);
    setIsModalOpen(true);
  };

  const handleOpenEdit = (toy) => {
    setEditingToyId(toy.id);
    setFormData({
      name: toy.name || '',
      brand: toy.brand || '',
      category: toy.category || 'STEM_ROBOTICS',
      ageGroup: toy.ageGroup || '6-8 Years',
      material: toy.material || '',
      price: toy.price || '',
      mrp: toy.mrp || '',
      discountPrice: toy.discountPrice || '',
      stockQuantity: toy.stockQuantity ?? '50',
      imageUrl: toy.imageUrl || '',
      description: toy.description || '',
      safetyCertified: toy.safetyCertified !== false,
      safetyCertification: toy.safetyCertification || 'BIS IS-9873 / ASTM F963',
      featured: Boolean(toy.featured),
      rating: toy.rating || 4.8,
      reviewCount: toy.reviewCount || 50,
    });
    setIsModalOpen(true);
  };

  const handleSubmitForm = async (e) => {
    e.preventDefault();
    if (!formData.name.trim() || !formData.brand.trim() || !formData.price) {
      toast.error('Please fill in required fields (Name, Brand, Price)');
      return;
    }

    setSubmitting(true);
    try {
      const payload = {
        ...formData,
        price: Number(formData.price),
        mrp: formData.mrp ? Number(formData.mrp) : Number(formData.price),
        discountPrice: formData.discountPrice ? Number(formData.discountPrice) : null,
        stockQuantity: Number(formData.stockQuantity) || 0,
        rating: Number(formData.rating) || 4.8,
        reviewCount: Number(formData.reviewCount) || 50,
      };

      if (editingToyId) {
        await adminService.updateProduct(editingToyId, payload);
        toast.success(`Updated "${payload.name}"`);
      } else {
        await adminService.createProduct(payload);
        toast.success(`Created "${payload.name}"`);
      }
      setIsModalOpen(false);
      loadToys(page);
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Failed to save toy');
    } finally {
      setSubmitting(false);
    }
  };

  const handleInlineStockSave = async (toy) => {
    const newQty = Number(inlineStock[toy.id]);
    if (isNaN(newQty) || newQty < 0) {
      toast.error('Stock must be 0 or greater');
      return;
    }
    try {
      const res = await adminService.updateProductStock(toy.id, newQty);
      if (res.success && res.data) {
        setToys((prev) => prev.map((item) => (item.id === toy.id ? res.data : item)));
        toast.success(`Stock updated for ${toy.name}`);
      }
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Stock update failed');
    }
  };

  const handleDeleteToy = async (id, name) => {
    if (!window.confirm(`Delete "${name}" from the catalog?`)) return;
    try {
      await adminService.deleteProduct(id);
      toast.success(`Deleted "${name}"`);
      loadToys(page);
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Failed to delete toy');
    }
  };

  return (
    <div className="admin-panel">
      {/* Toolbar */}
      <div className="admin-toolbar">
        <div className="admin-toolbar-left" style={{ flexWrap: 'wrap' }}>
          <div className="admin-search-wrapper">
            <span className="search-icon">🔍</span>
            <input
              type="text"
              className="admin-search-input"
              placeholder="Search 850+ toys by name, brand…"
              value={searchTerm}
              onChange={(e) => { setSearchTerm(e.target.value); setPage(0); }}
            />
            {searchTerm && (
              <button className="search-clear-btn" onClick={() => { setSearchTerm(''); setPage(0); }}>✕</button>
            )}
          </div>

          <select
            className="admin-cat-select"
            value={categoryFilter}
            onChange={(e) => { setCategoryFilter(e.target.value); setPage(0); }}
          >
            <option value="all">All Categories</option>
            {CATEGORIES.map((c) => (
              <option key={c.value} value={c.value}>{c.label}</option>
            ))}
          </select>

          <select
            className="admin-cat-select"
            value={ageFilter}
            onChange={(e) => { setAgeFilter(e.target.value); setPage(0); }}
          >
            <option value="all">All Age Groups</option>
            {AGE_GROUPS.map((age) => (
              <option key={age} value={age}>{age}</option>
            ))}
          </select>

          <button
            type="button"
            className={`admin-toggle-chip ${lowStockOnly ? 'active' : ''}`}
            onClick={() => { setLowStockOnly((v) => !v); setPage(0); }}
          >
            ⚠️ Low Stock (&lt;10)
          </button>

          <span style={{ fontSize: '12.5px', color: 'var(--text-secondary)', fontWeight: 600 }}>
            {totalElements} items
          </span>
        </div>

        <button type="button" className="btn-add-toy" onClick={handleOpenCreate}>
          <span>➕</span> Add New Toy
        </button>
      </div>

      {/* Table */}
      {loading ? (
        <div className="admin-loading-box">Loading paginated toy inventory…</div>
      ) : toys.length === 0 ? (
        <div className="admin-empty-table">
          <h4>No toys matching your filters</h4>
          <p>Try adjusting search, age group, or stock filters.</p>
        </div>
      ) : (
        <>
          <div className="table-responsive">
            <table className="admin-table">
              <thead>
                <tr>
                  <th style={{ width: '56px' }}>Item</th>
                  <th>Toy &amp; Brand</th>
                  <th>Category &amp; Age</th>
                  <th>Pricing</th>
                  <th>Safety / Featured</th>
                  <th>Inline Stock Update</th>
                  <th style={{ textAlign: 'right' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {toys.map((toy) => (
                  <tr key={toy.id}>
                    <td>
                      <img
                        src={toy.imageUrl || 'https://images.unsplash.com/photo-1596461404969-9ae70f2830c1?auto=format&fit=crop&w=120&q=80'}
                        alt={toy.name}
                        className="toy-thumb"
                      />
                    </td>
                    <td>
                      <div className="toy-cell-title">{toy.name}</div>
                      <div className="toy-cell-brand">{toy.brand} • {toy.material}</div>
                    </td>
                    <td>
                      <div style={{ marginBottom: '4px' }}>
                        <span className="table-cat-badge">{toy.category.replace(/_/g, ' ')}</span>
                      </div>
                      <span className="table-age-badge">🎯 {toy.ageGroup}</span>
                    </td>
                    <td>
                      <div className="price-tag">{formatINR(toy.price)}</div>
                      {toy.mrp && toy.mrp > toy.price && (
                        <div className="mrp-tag">MRP: {formatINR(toy.mrp)}</div>
                      )}
                    </td>
                    <td>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '4px', alignItems: 'flex-start' }}>
                        <span className="badge-bis-ok">
                          🛡️ {toy.safetyCertification || 'BIS Certified'}
                        </span>
                        {toy.featured && (
                          <span className="badge-featured">★ Featured</span>
                        )}
                      </div>
                    </td>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                        <input
                          type="number"
                          min="0"
                          className="quick-stock-input"
                          value={inlineStock[toy.id] ?? toy.stockQuantity}
                          onChange={(e) => setInlineStock({ ...inlineStock, [toy.id]: e.target.value })}
                        />
                        <button
                          type="button"
                          className="btn-edit-row"
                          onClick={() => handleInlineStockSave(toy)}
                          title="Save stock quantity"
                        >
                          Save
                        </button>
                        <span className={`stock-badge ${toy.stockQuantity < 10 ? 'low' : 'ok'}`}>
                          {toy.stockQuantity}
                        </span>
                      </div>
                    </td>
                    <td style={{ textAlign: 'right' }}>
                      <div className="row-actions">
                        <button type="button" className="btn-edit-row" onClick={() => handleOpenEdit(toy)}>
                          ✏️ Edit
                        </button>
                        <button type="button" className="btn-delete-row" onClick={() => handleDeleteToy(toy.id, toy.name)}>
                          🗑️
                        </button>
                      </div>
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
                Page <strong>{page + 1}</strong> of <strong>{totalPages}</strong> ({totalElements} total toys)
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

      {/* Create / Edit Modal */}
      {isModalOpen && (
        <div className="modal-overlay" onClick={(e) => e.target === e.currentTarget && setIsModalOpen(false)}>
          <div className="modal-card admin-modal-card" style={{ maxHeight: '90vh', overflowY: 'auto' }}>
            <button className="modal-close" onClick={() => setIsModalOpen(false)}>✕</button>
            <h2 className="modal-title" style={{ textAlign: 'left', marginBottom: '4px' }}>
              {editingToyId ? '✏️ Edit Toy Product' : '➕ Add New Toy Product'}
            </h2>
            <p className="modal-subtitle" style={{ textAlign: 'left', marginBottom: '18px' }}>
              Configure toy specs, safety certifications, pricing, and inventory levels.
            </p>

            <form onSubmit={handleSubmitForm} className="admin-modal-form">
              <div className="form-row-2">
                <div className="form-group">
                  <label>Toy Name *</label>
                  <input
                    type="text"
                    className="form-input"
                    required
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  />
                </div>
                <div className="form-group">
                  <label>Brand *</label>
                  <input
                    type="text"
                    className="form-input"
                    required
                    value={formData.brand}
                    onChange={(e) => setFormData({ ...formData, brand: e.target.value })}
                  />
                </div>
              </div>

              <div className="form-row-3">
                <div className="form-group">
                  <label>Category *</label>
                  <select
                    className="form-input"
                    value={formData.category}
                    onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                  >
                    {CATEGORIES.map((c) => (
                      <option key={c.value} value={c.value}>{c.label}</option>
                    ))}
                  </select>
                </div>
                <div className="form-group">
                  <label>Age Group *</label>
                  <select
                    className="form-input"
                    value={formData.ageGroup}
                    onChange={(e) => setFormData({ ...formData, ageGroup: e.target.value })}
                  >
                    {AGE_GROUPS.map((a) => (
                      <option key={a} value={a}>{a}</option>
                    ))}
                  </select>
                </div>
                <div className="form-group">
                  <label>Material *</label>
                  <input
                    type="text"
                    className="form-input"
                    required
                    value={formData.material}
                    onChange={(e) => setFormData({ ...formData, material: e.target.value })}
                  />
                </div>
              </div>

              <div className="form-row-3">
                <div className="form-group">
                  <label>Selling Price (₹) *</label>
                  <input
                    type="number"
                    min="1"
                    className="form-input"
                    required
                    value={formData.price}
                    onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                  />
                </div>
                <div className="form-group">
                  <label>MRP (₹)</label>
                  <input
                    type="number"
                    min="1"
                    className="form-input"
                    value={formData.mrp}
                    onChange={(e) => setFormData({ ...formData, mrp: e.target.value })}
                  />
                </div>
                <div className="form-group">
                  <label>Stock Quantity *</label>
                  <input
                    type="number"
                    min="0"
                    className="form-input"
                    required
                    value={formData.stockQuantity}
                    onChange={(e) => setFormData({ ...formData, stockQuantity: e.target.value })}
                  />
                </div>
              </div>

              <div className="form-row-2">
                <div className="form-group">
                  <label>Discount Price (₹)</label>
                  <input
                    type="number"
                    min="0"
                    className="form-input"
                    value={formData.discountPrice}
                    onChange={(e) => setFormData({ ...formData, discountPrice: e.target.value })}
                  />
                </div>
                <div className="form-group">
                  <label>Safety Certification (BIS / ASTM / EN71)</label>
                  <input
                    type="text"
                    className="form-input"
                    value={formData.safetyCertification}
                    onChange={(e) => setFormData({ ...formData, safetyCertification: e.target.value })}
                  />
                </div>
              </div>

              <div className="form-group">
                <label>Image URL</label>
                <input
                  type="url"
                  className="form-input"
                  value={formData.imageUrl}
                  onChange={(e) => setFormData({ ...formData, imageUrl: e.target.value })}
                />
              </div>

              <div className="form-group">
                <label>Description</label>
                <textarea
                  className="form-input"
                  rows="3"
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                />
              </div>

              <div style={{ display: 'flex', gap: '20px', flexWrap: 'wrap', padding: '4px 0' }}>
                <label style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '13px', fontWeight: 600, cursor: 'pointer' }}>
                  <input
                    type="checkbox"
                    checked={formData.safetyCertified}
                    onChange={(e) => setFormData({ ...formData, safetyCertified: e.target.checked })}
                    style={{ width: '16px', height: '16px', accentColor: 'var(--brand-navy)' }}
                  />
                  🛡️ Safety Certified
                </label>

                <label style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '13px', fontWeight: 600, cursor: 'pointer' }}>
                  <input
                    type="checkbox"
                    checked={formData.featured}
                    onChange={(e) => setFormData({ ...formData, featured: e.target.checked })}
                    style={{ width: '16px', height: '16px', accentColor: 'var(--brand-navy)' }}
                  />
                  ★ Featured on Storefront
                </label>
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '12px', borderTop: '1px solid var(--border-subtle)', paddingTop: '14px' }}>
                <button type="button" className="btn-ghost" onClick={() => setIsModalOpen(false)}>Cancel</button>
                <button type="submit" className="btn-primary" disabled={submitting}>
                  {submitting ? 'Saving…' : editingToyId ? 'Update Toy' : 'Create Toy'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
