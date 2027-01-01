import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/useAuth';

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();            // forget the token (from 11c)
    navigate('/login');
  };

  return (
    <nav className="navbar">
      <span className="brand">💰 ExpenseMate</span>

      {/* NavLink is a link that highlights itself when its page is open */}
      <div className="nav-links">
        <NavLink to="/" end>Dashboard</NavLink>
        <NavLink to="/transactions">Transactions</NavLink>
        <NavLink to="/categories">Categories</NavLink>
      </div>

      <div className="nav-user">
        <span>{user?.fullName}</span>
        <button className="btn btn-outline" onClick={handleLogout}>Logout</button>
      </div>
    </nav>
  );
}