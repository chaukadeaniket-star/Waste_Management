import React from 'react';
import { Link, useLocation } from 'react-router-dom';

function Header({ user, setUser }) {
  const location = useLocation();
  const isLoggedIn = user?.signedIn;

  const handleLogout = () => {
    localStorage.removeItem('smwm_user');
    setUser(null);
  };

  return (
    <header className="app-header">
      <div className="header-content">
        <div className="brand">
          <h1 className="brand-title">SMART MUNICIPAL WASTE MANAGEMENT</h1>
          <p className="brand-subtitle">&amp; CITIZEN COMPLAINT PORTAL</p>
        </div>
        {isLoggedIn && (
          <button className="btn btn-secondary" onClick={handleLogout}>Logout</button>
        )}
      </div>
      {isLoggedIn && (
        <nav className="app-nav" aria-label="Primary">
          <Link to="/dashboard" className={`tab ${location.pathname === '/dashboard' ? 'active' : ''}`}>Dashboard</Link>
          <Link to="/waste-pickup" className={`tab ${location.pathname === '/waste-pickup' ? 'active' : ''}`}>Waste Pickup</Link>
          <Link to="/complaints" className={`tab ${location.pathname === '/complaints' ? 'active' : ''}`}>Complaints</Link>
        </nav>
      )}
    </header>
  );
}

export default Header;