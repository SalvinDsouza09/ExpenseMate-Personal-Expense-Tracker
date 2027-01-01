import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/useAuth';
import Layout from './Layout';

// Logged in  -> show the page (inside the Layout, which has the navbar)
// Not logged in -> send to /login
export default function ProtectedRoute() {
  const { isAuthenticated } = useAuth();
  return isAuthenticated ? <Layout /> : <Navigate to="/login" replace />;
}