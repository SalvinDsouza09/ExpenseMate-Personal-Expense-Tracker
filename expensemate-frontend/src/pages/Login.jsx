import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/useAuth';
import { getErrorMessage } from '../api/errors';

export default function Login() {
  // Open the shared box from 11c and take what we need
  const { login, isAuthenticated } = useAuth();
  const navigate = useNavigate();   // lets us jump to another page from code

  // What the user typed
  const [form, setForm] = useState({ email: '', password: '' });
  // The red error message (empty = no error)
  const [error, setError] = useState('');
  // true while we wait for the backend, so the button can say "Logging in..."
  const [loading, setLoading] = useState(false);

  // Already logged in? No need to see this page, go to the dashboard.
  if (isAuthenticated) {
    return <Navigate to="/" replace />;
  }

  // Runs on every keystroke. e.target.name is "email" or "password",
  // so one function handles both inputs.
  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  // Runs when the user clicks "Log in"
  const handleSubmit = async (e) => {
    e.preventDefault();   // stop the browser's default page reload
    setError('');
    setLoading(true);
    try {
      await login(form.email, form.password);   // calls your backend
      navigate('/');                             // success: go to the dashboard
    } catch (err) {
      setError(getErrorMessage(err));            // e.g. "Invalid email or password"
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <form className="card auth-card" onSubmit={handleSubmit}>
        <h1>Welcome back</h1>
        <p className="muted">Log in to your ExpenseMate account</p>

        {/* Only shows when error is not empty */}
        {error && <div className="alert">{error}</div>}

        <label>
          Email
          <input
            type="email"
            name="email"
            value={form.email}
            onChange={handleChange}
            placeholder="you@example.com"
            required
            autoFocus
          />
        </label>

        <label>
          Password
          <input
            type="password"
            name="password"
            value={form.password}
            onChange={handleChange}
            placeholder="Your password"
            required
          />
        </label>

        <button className="btn btn-primary" disabled={loading}>
          {loading ? 'Logging in...' : 'Log in'}
        </button>

        <p className="muted center">
          No account? <Link to="/register">Create one</Link>
        </p>
      </form>
    </div>
  );
}