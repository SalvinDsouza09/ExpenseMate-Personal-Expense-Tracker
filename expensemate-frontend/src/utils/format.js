// Shows numbers as Indian rupees: 1250.5 -> ₹1,250.50
const inr = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' });

export const formatMoney = (value) => inr.format(Number(value ?? 0));

// "2026-12-03" -> "3 Dec 2026"
export const formatDate = (iso) =>
  new Date(iso + 'T00:00:00').toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });