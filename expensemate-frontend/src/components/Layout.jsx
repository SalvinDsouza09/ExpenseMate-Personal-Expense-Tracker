import { Outlet } from 'react-router-dom';
import Navbar from './Navbar';

// The frame around every private page: navbar on top, the page below it.
// <Outlet /> is the empty slot where React Router puts the current page
// (Dashboard, Transactions or Categories).
export default function Layout() {
  return (
    <>
      <Navbar />
      <main className="container">
        <Outlet />
      </main>
    </>
  );
}