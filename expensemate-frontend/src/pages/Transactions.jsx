import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/axios';
import { getErrorMessage, getFieldErrors } from '../api/errors';
import { formatDate, formatMoney } from '../utils/format';

// Today as YYYY-MM-DD in the user's own timezone (what <input type="date"> expects)
const today = () => new Date().toLocaleDateString('en-CA');

const emptyForm = () => ({
  title: '',
  amount: '',
  categoryId: '',
  transactionDate: today(),
  description: '',
});

const emptyFilters = { type: '', categoryId: '', startDate: '', endDate: '' };

export default function Transactions() {
  const [categories, setCategories] = useState([]);
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);

  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);   // null = adding, number = editing
  const [filters, setFilters] = useState(emptyFilters);

  const [error, setError] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});
  const [saving, setSaving] = useState(false);

  // ---------- Loading data ----------

  // Categories: needed for the form dropdown and the filter dropdown
  const loadCategories = useCallback(async () => {
    try {
      const { data } = await api.get('/api/categories');
      setCategories(data);
    } catch (err) {
      setError(getErrorMessage(err));
    }
  }, []);

  // Transactions: send only the filters that are filled in
  const loadTransactions = useCallback(async () => {
    const params = {};
    if (filters.type) params.type = filters.type;
    if (filters.categoryId) params.categoryId = filters.categoryId;
    if (filters.startDate) params.startDate = filters.startDate;
    if (filters.endDate) params.endDate = filters.endDate;

    try {
      const { data } = await api.get('/api/transactions', { params });
      setTransactions(data);
      setError('');
    } catch (err) {
      setError(getErrorMessage(err));   // e.g. "Start date must not be after end date"
    } finally {
      setLoading(false);
    }
  }, [filters]);

  useEffect(() => {
    loadCategories();
  }, [loadCategories]);

  // Runs once at the start AND again every time a filter changes
  useEffect(() => {
    loadTransactions();
  }, [loadTransactions]);

  // ---------- Form ----------

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const resetForm = () => {
    setForm(emptyForm());
    setEditingId(null);
    setFieldErrors({});
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setFieldErrors({});
    setSaving(true);

    // Convert the text from the inputs into what the backend expects
    const body = {
      title: form.title,
      amount: Number(form.amount),
      categoryId: Number(form.categoryId),
      transactionDate: form.transactionDate,
      description: form.description,
    };

    try {
      if (editingId) {
        await api.put(`/api/transactions/${editingId}`, body);
      } else {
        await api.post('/api/transactions', body);
      }
      resetForm();
      await loadTransactions();
    } catch (err) {
      setFieldErrors(getFieldErrors(err));
      setError(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const startEdit = (t) => {
    setError('');
    setFieldErrors({});
    setEditingId(t.id);
    setForm({
      title: t.title,
      amount: String(t.amount),
      categoryId: String(t.categoryId),
      transactionDate: t.transactionDate,
      description: t.description || '',
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDelete = async (t) => {
    if (!window.confirm(`Delete "${t.title}"?`)) {
      return;
    }
    try {
      await api.delete(`/api/transactions/${t.id}`);
      if (editingId === t.id) {
        resetForm();
      }
      await loadTransactions();
    } catch (err) {
      setError(getErrorMessage(err));
    }
  };

  // ---------- Filters ----------

  const handleFilterChange = (e) => setFilters({ ...filters, [e.target.name]: e.target.value });

  const hasFilters = Object.values(filters).some(Boolean);

  // ---------- Small calculations for the screen ----------

  // Which category is picked in the form? Used to show "saved as Income/Expense"
  const selectedCategory = categories.find((c) => String(c.id) === form.categoryId);

  // Totals of what is currently listed. Added in paise (integers) to avoid decimal errors.
  const sumOf = (type) =>
    transactions
      .filter((t) => t.type === type)
      .reduce((total, t) => total + Math.round(Number(t.amount) * 100), 0) / 100;

  const typeLabel = (type) => (type === 'INCOME' ? 'Income' : 'Expense');

  // ---------- Screen ----------

  return (
    <>
      <h1>Transactions</h1>
      <p className="muted">Record money coming in and going out.</p>

      {error && <div className="alert">{error}</div>}

      {/* No categories yet: a transaction can't exist without one */}
      {categories.length === 0 && !loading && (
        <div className="card">
          <p className="muted">
            You need at least one category before adding transactions.
          </p>
          <Link to="/categories">Create a category →</Link>
        </div>
      )}

      {/* ---------- Add / edit form ---------- */}
      {categories.length > 0 && (
        <form className="card" onSubmit={handleSubmit}>
          <h2>{editingId ? 'Edit transaction' : 'Add a transaction'}</h2>

          <div className="form-grid-txn">
            <label className="span-2">
              Title
              <input name="title" value={form.title} onChange={handleChange}
                     placeholder="e.g. Lunch" required />
              {fieldErrors.title && <span className="field-error">{fieldErrors.title}</span>}
            </label>

            <label>
              Amount (₹)
              <input type="number" name="amount" value={form.amount} onChange={handleChange}
                     step="0.01" min="0.01" placeholder="0.00" required />
              {fieldErrors.amount && <span className="field-error">{fieldErrors.amount}</span>}
            </label>

            <label>
              Category
              <select name="categoryId" value={form.categoryId} onChange={handleChange} required>
                <option value="">Select a category</option>
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name} ({typeLabel(c.type)})
                  </option>
                ))}
              </select>
              {selectedCategory && (
                <span className="hint">Will be saved as {typeLabel(selectedCategory.type)}</span>
              )}
              {fieldErrors.categoryId && <span className="field-error">{fieldErrors.categoryId}</span>}
            </label>

            <label>
              Date
              <input type="date" name="transactionDate" value={form.transactionDate}
                     onChange={handleChange} required />
              {fieldErrors.transactionDate && (
                <span className="field-error">{fieldErrors.transactionDate}</span>
              )}
            </label>

            <label>
              Description (optional)
              <input name="description" value={form.description} onChange={handleChange}
                     placeholder="Notes" />
            </label>

            <div className="actions span-3">
              {editingId && (
                <button type="button" className="btn btn-outline" onClick={resetForm}>Cancel</button>
              )}
              <button className="btn btn-primary" disabled={saving}>
                {saving ? 'Saving...' : editingId ? 'Save changes' : 'Add transaction'}
              </button>
            </div>
          </div>
        </form>
      )}

      {/* ---------- Filters ---------- */}
      <div className="card">
        <div className="filters">
          <label>
            Type
            <select name="type" value={filters.type} onChange={handleFilterChange}>
              <option value="">All</option>
              <option value="INCOME">Income</option>
              <option value="EXPENSE">Expense</option>
            </select>
          </label>

          <label>
            Category
            <select name="categoryId" value={filters.categoryId} onChange={handleFilterChange}>
              <option value="">All</option>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </select>
          </label>

          <label>
            From
            <input type="date" name="startDate" value={filters.startDate} onChange={handleFilterChange} />
          </label>

          <label>
            To
            <input type="date" name="endDate" value={filters.endDate} onChange={handleFilterChange} />
          </label>

          <button type="button" className="btn btn-outline" disabled={!hasFilters}
                  onClick={() => setFilters(emptyFilters)}>
            Clear
          </button>
        </div>
      </div>

      {/* ---------- The list ---------- */}
      <div className="card">
        {loading && <p className="muted">Loading...</p>}

        {!loading && transactions.length === 0 && (
          <p className="muted">
            {hasFilters ? 'No transactions match these filters.' : 'No transactions yet.'}
          </p>
        )}

        {transactions.length > 0 && (
          <>
            <p className="summary-line">
              <span>{transactions.length} shown</span>
              <span className="income">Income {formatMoney(sumOf('INCOME'))}</span>
              <span className="expense">Expenses {formatMoney(sumOf('EXPENSE'))}</span>
            </p>

            <table className="table">
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Title</th>
                  <th>Category</th>
                  <th>Amount</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {transactions.map((t) => (
                  <tr key={t.id}>
                    <td>{formatDate(t.transactionDate)}</td>
                    <td>
                      {t.title}
                      {t.description && <div className="hint">{t.description}</div>}
                    </td>
                    <td>
                      <span className={`badge ${t.type === 'INCOME' ? 'badge-income' : 'badge-expense'}`}>
                        {t.categoryName}
                      </span>
                    </td>
                    <td className={`amount-cell ${t.type === 'INCOME' ? 'income' : 'expense'}`}>
                      {t.type === 'INCOME' ? '+' : '−'}{formatMoney(t.amount)}
                    </td>
                    <td>
                      <div className="actions">
                        <button className="btn btn-outline btn-sm" onClick={() => startEdit(t)}>Edit</button>
                        <button className="btn btn-danger btn-sm" onClick={() => handleDelete(t)}>Delete</button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </>
        )}
      </div>
    </>
  );
}