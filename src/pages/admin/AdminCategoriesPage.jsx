import { useState, useEffect } from 'react';
import toast from 'react-hot-toast';
import { adminService } from '../../services/adminService';

const EMPTY_FORM = {
  code: '',
  name: '',
  description: '',
  icon: '🧸',
  active: true,
};

export default function AdminCategoriesPage() {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);

  const loadCategories = async () => {
    try {
      setLoading(true);
      const res = await adminService.getCategories();
      if (res.success && Array.isArray(res.data)) {
        setCategories(res.data);
      }
    } catch {
      toast.error('Failed to load categories');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCategories();
  }, []);

  const openCreate = () => {
    setEditingId(null);
    setForm(EMPTY_FORM);
    setModalOpen(true);
  };

  const openEdit = (cat) => {
    setEditingId(cat.id);
    setForm({
      code: cat.code,
      name: cat.name,
      description: cat.description || '',
      icon: cat.icon || '🧸',
      active: cat.active,
    });
    setModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (editingId) {
        await adminService.updateCategory(editingId, form);
        toast.success(`Updated category "${form.name}"`);
      } else {
        await adminService.createCategory(form);
        toast.success(`Created category "${form.name}"`);
      }
      setModalOpen(false);
      loadCategories();
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Failed to save category');
    } finally {
      setSaving(false);
    }
  };

  const handleToggle = async (cat) => {
    try {
      const res = await adminService.toggleCategoryStatus(cat.id);
      if (res.success) {
        toast.success(`${cat.name} is now ${res.data.active ? 'Active' : 'Inactive'}`);
        loadCategories();
      }
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Failed to update category status');
    }
  };

  const handleDelete = async (cat) => {
    if (!window.confirm(`Delete category "${cat.name}"?`)) return;
    try {
      await adminService.deleteCategory(cat.id);
      toast.success(`Deleted "${cat.name}"`);
      setCategories((prev) => prev.filter((c) => c.id !== cat.id));
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Failed to delete category');
    }
  };

  return (
    <div className="admin-panel">
      <div className="admin-toolbar">
        <div>
          <h2 className="admin-panel-title">Toy Categories ({categories.length})</h2>
          <p className="admin-panel-sub">Create, edit, or toggle active status for storefront categories</p>
        </div>
        <button type="button" className="btn-add-toy" onClick={openCreate}>
          <span>➕</span> Add Category
        </button>
      </div>

      {loading ? (
        <div className="admin-loading-box">Loading categories…</div>
      ) : (
        <div className="table-responsive">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Category</th>
                <th>Code</th>
                <th>Description</th>
                <th>Products</th>
                <th>Status</th>
                <th style={{ textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {categories.map((cat) => (
                <tr key={cat.id}>
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                      <span style={{ fontSize: '22px' }}>{cat.icon}</span>
                      <span className="toy-cell-title">{cat.name}</span>
                    </div>
                  </td>
                  <td>
                    <span className="table-cat-badge">{cat.code}</span>
                  </td>
                  <td style={{ fontSize: '12.5px', color: 'var(--text-secondary)', maxWidth: '320px' }}>
                    {cat.description || '—'}
                  </td>
                  <td>
                    <span className="stock-badge ok">{cat.productCount} toys</span>
                  </td>
                  <td>
                    <button
                      type="button"
                      className={`status-switch-btn ${cat.active ? 'active' : 'inactive'}`}
                      onClick={() => handleToggle(cat)}
                    >
                      {cat.active ? '● Active' : '○ Inactive'}
                    </button>
                  </td>
                  <td style={{ textAlign: 'right' }}>
                    <div className="row-actions">
                      <button type="button" className="btn-edit-row" onClick={() => openEdit(cat)}>
                        ✏️ Edit
                      </button>
                      <button type="button" className="btn-delete-row" onClick={() => handleDelete(cat)}>
                        🗑️
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {modalOpen && (
        <div className="modal-overlay" onClick={(e) => e.target === e.currentTarget && setModalOpen(false)}>
          <div className="modal-card admin-modal-card" style={{ maxWidth: '500px' }}>
            <button className="modal-close" onClick={() => setModalOpen(false)}>✕</button>
            <h2 className="modal-title" style={{ textAlign: 'left', marginBottom: '16px' }}>
              {editingId ? '✏️ Edit Category' : '➕ Create Toy Category'}
            </h2>
            <form onSubmit={handleSubmit} className="admin-modal-form">
              <div className="form-row-2">
                <div className="form-group">
                  <label>Category Name *</label>
                  <input
                    type="text"
                    className="form-input"
                    required
                    placeholder="e.g. Outdoor Play"
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                  />
                </div>
                <div className="form-group">
                  <label>Category Code *</label>
                  <input
                    type="text"
                    className="form-input"
                    required
                    placeholder="e.g. OUTDOOR_PLAY"
                    value={form.code}
                    onChange={(e) => setForm({ ...form, code: e.target.value })}
                  />
                </div>
              </div>

              <div className="form-row-2">
                <div className="form-group">
                  <label>Emoji Icon</label>
                  <input
                    type="text"
                    className="form-input"
                    value={form.icon}
                    onChange={(e) => setForm({ ...form, icon: e.target.value })}
                  />
                </div>
                <div className="form-group" style={{ justifyContent: 'flex-end' }}>
                  <label style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer', marginBottom: '8px' }}>
                    <input
                      type="checkbox"
                      checked={form.active}
                      onChange={(e) => setForm({ ...form, active: e.target.checked })}
                      style={{ width: '16px', height: '16px', accentColor: 'var(--brand-navy)' }}
                    />
                    Active on Storefront
                  </label>
                </div>
              </div>

              <div className="form-group">
                <label>Description</label>
                <textarea
                  className="form-input"
                  rows="3"
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                />
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '8px' }}>
                <button type="button" className="btn-ghost" onClick={() => setModalOpen(false)}>Cancel</button>
                <button type="submit" className="btn-primary" disabled={saving}>
                  {saving ? 'Saving…' : editingId ? 'Update Category' : 'Create Category'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
