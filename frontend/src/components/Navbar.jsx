import React from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useApp } from '../context/AppContext.jsx';

export default function Navbar() {
  const { user, logout } = useApp();
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const isGroupPage = location.pathname.startsWith('/group/');

  return (
    <nav className="navbar">
      <div className="navbar-inner">
        <div className="navbar-left">
          {isGroupPage && (
            <button className="btn-icon back-btn" onClick={() => navigate('/dashboard')} title="Back">
              ←
            </button>
          )}
          <Link to="/dashboard" className="navbar-brand">
            <span className="brand-icon-sm">₹</span>
            <span>SplitEase</span>
          </Link>
        </div>
        <div className="navbar-right">
          <div className="user-pill">
            <div className="user-avatar">{user?.name?.charAt(0).toUpperCase()}</div>
            <div className="user-info">
              <span className="user-name">{user?.name}</span>
              <span className={`user-role-badge ${user?.role}`}>{user?.role}</span>
            </div>
          </div>
          <button className="btn btn-ghost btn-sm" onClick={handleLogout}>Sign out</button>
        </div>
      </div>
    </nav>
  );
}
