import { useEffect, useState } from 'react';
import api from '../api/axios';
import { getErrorMessage } from '../api/errors';
import { formatDate, formatMoney } from '../utils/format';
import { useAuth } from '../context/useAuth';

export default function Dashboard() {
  const { user } = useAuth();
  const [data, setData] = useState(null);   // the backend's answer
  const [error, setError] = useState('');

  // useEffect with [] runs ONCE when the page first appears.
  // We call GET /api/dashboard; the token is attached automatically by api/axios.js.
  useEffect(() => {
    api.get('/api/dashboard')
      .then((res) => setData(res.data))
      .catch((err) => setError(getErrorMessage(err)));
  }, []);

  if (error) return <div className="alert">{error}</div>;
  if (!data) return <p className="muted">Loading...</p>;

  return (
    <>
      <h1>Hi, {user?.fullName} 👋</h1>
      <p className="muted">
        {formatDate(data.periodStart)} – {formatDate(data.periodEnd)}
        {' · '}{data.transactionCount} transactions
      </p>

      <div className="stats">
        <div className="card stat">
          <span className="muted">Income</span>
          <strong className="income">{formatMoney(data.totalIncome)}</strong>
        </div>
        <div className="card stat">
          <span className="muted">Expenses</span>
          <strong className="expense">{formatMoney(data.totalExpense)}</strong>
        </div>
        <div className="card stat">
          <span className="muted">Balance</span>
          <strong className={Number(data.balance) < 0 ? 'expense' : 'income'}>
            {formatMoney(data.balance)}
          </strong>
        </div>
      </div>
    </>
  );
}