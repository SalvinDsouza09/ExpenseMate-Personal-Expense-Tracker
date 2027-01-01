import { useCallback, useEffect, useState } from 'react';
import api from '../api/axios';
import { getErrorMessage, getFieldErrors } from '../api/errors';

// What an empty form looks like
const emptyForm = { name: '', type: 'EXPENSE', description: '' };

export default function Categories() {
  const [categories, setCategories] = useState([]);   // the list from the backend
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState(emptyForm);        // what is typed in the form
  const [editingId, setEditingId] = useState(null);   // null = adding, a number = editing that category
  const [error, setError] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});
  const [saving, setSaving] = useState(false);

  // Ask the backend for all categories and store them
  const loadCategories = useCallback(async () => {
    try {
      const { data } = await api.get('/api/categories');
      setCategories(data);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, []);

  // Run once when the page opens
  useEffect(() => {
    loadCategories();
  }, [loadCategories]);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const resetForm = () => {
    setForm(emptyForm);
    setEditingId(null);
    setFieldErrors({});
  };

  // Add or save, depending on editingId
  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setFieldErrors({});
    setSaving(true);
    try {
      if (editingId) {
        await api.put(`/api/categories/${editingId}`, form);
      } else {
        await api.post('/api/categories', form);
      }
      resetForm();
      await loadCategories();   // refresh the list
    } catch (err) {
      setFieldErrors(getFieldErrors(err));
      setError(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  // Copy a row into the form so it can be edited
  const startEdit = (category) => {
    setError('');
    setFieldErrors({});
    setEditingId(category.id);
    setForm({
      name: category.name,
      type: category.type,
      description: category.description || '',
    });
  };

  const handleDelete = async (category) => {
    if (!window.confirm(`Delete "${category.name}"?`)) {
      return;
    }
    setError('');
    try {
      await api.delete(`/api/categories/${category.id}`);
      if (editingId === category.id) {
        resetForm();
      }
      await loadCategories();
    } catch (err) {
      setError(getErrorMessage(err));   // e.g. "Cannot delete a category that still has transactions"
    }
  };

  return (
    <>
      <h1>Categories</h1>
      <p className="muted">Group your income and expenses, like Food, Rent or Salary.</p>

      {error && <div className="alert">{error}</div>}

      {/* ---------- Add / edit form ---------- */}
      <form className="card" onSubmit={handleSubmit}>
        <h2>{editingId ? 'Edit category' : 'Add a category'}</h2>

        <div className="form-grid">
          <label>
            Name
            <input name="name" value={form.name} onChange={handleChange}
                   placeholder="e.g. Food" required />
            {fieldErrors.name && <span className="field-error">{fieldErrors.name}</span>}
          </label>

          <label>
            Type
            <select name="type" value={form.type} onChange={handleChange}>
              <option value="EXPENSE">Expense</option>
              <option value="INCOME">Income</option>
            </select>
          </label>

          <label>
            Description (optional)
            <input name="description" value={form.description} onChange={handleChange}
                   placeholder="e.g. Groceries and eating out" />
            {fieldErrors.description && <span className="field-error">{fieldErrors.description}</span>}
          </label>

          <div className="actions">
            <button className="btn btn-primary" disabled={saving}>
              {saving ? 'Saving...' : editingId ? 'Save changes' : 'Add'}
            </button>
            {editingId && (
              <button type="button" className="btn btn-outline" onClick={resetForm}>
                Cancel
              </button>
            )}
          </div>
        </div>
      </form>

      {/* ---------- The list ---------- */}
      <div className="card">
        {loading && <p className="muted">Loading...</p>}

        {!loading && categories.length === 0 && (
          <p className="muted">No categories yet. Add your first one above.</p>
        )}

        {categories.length > 0 && (
          <table className="table">
            <thead>
              <tr>
                <th>Name</th>
                <th>Type</th>
                <th>Description</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {categories.map((c) => (
                <tr key={c.id}>
                  <td>{c.name}</td>
                  <td>
                    <span className={`badge ${c.type === 'INCOME' ? 'badge-income' : 'badge-expense'}`}>
                      {c.type === 'INCOME' ? 'Income' : 'Expense'}
                    </span>
                  </td>
                  <td className="muted-cell">{c.description}</td>
                  <td>
                    <div className="actions">
                      <button className="btn btn-outline btn-sm" onClick={() => startEdit(c)}>Edit</button>
                      <button className="btn btn-danger btn-sm" onClick={() => handleDelete(c)}>Delete</button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </>
  );
}