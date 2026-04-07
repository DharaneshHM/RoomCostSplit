import React, { useEffect, useState } from 'react';
import { Routes, Route, Navigate, useNavigate } from 'react-router-dom';
import { useApp } from './context/AppContext.jsx';
import Login from './components/Login.jsx';
import SetupAdmin from './components/SetupAdmin.jsx';
import AdminDashboard from './components/AdminDashboard.jsx';
import MemberDashboard from './components/MemberDashboard.jsx';
import GroupDetail from './components/GroupDetail.jsx';
import Navbar from './components/Navbar.jsx';

function ProtectedRoute({ children, adminOnly = false }) {
  const { user, token } = useApp();
  if (!token || !user) return <Navigate to="/login" replace />;
  if (adminOnly && user.role !== 'admin') return <Navigate to="/dashboard" replace />;
  return children;
}

export default function App() {
  const { user, token, checkAdmin } = useApp();
  const [adminExists, setAdminExists] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    checkAdmin().then(data => setAdminExists(data.exists));
  }, []);

  if (adminExists === null) {
    return (
      <div className="loading-screen">
        <div className="loading-spinner"></div>
        <p>Loading SplitEase…</p>
      </div>
    );
  }

  return (
    <div className="app-shell">
      {user && token && <Navbar />}
      <main className="main-content">
        <Routes>
          <Route path="/" element={
            !adminExists
              ? <Navigate to="/setup" replace />
              : token && user
                ? <Navigate to="/dashboard" replace />
                : <Navigate to="/login" replace />
          } />
          <Route path="/setup" element={
            adminExists ? <Navigate to="/login" replace /> : <SetupAdmin />
          } />
          <Route path="/login" element={
            token && user ? <Navigate to="/dashboard" replace /> : <Login />
          } />
          <Route path="/dashboard" element={
            <ProtectedRoute>
              {user?.role === 'admin' ? <AdminDashboard /> : <MemberDashboard />}
            </ProtectedRoute>
          } />
          <Route path="/group/:id" element={
            <ProtectedRoute>
              <GroupDetail />
            </ProtectedRoute>
          } />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
    </div>
  );
}
