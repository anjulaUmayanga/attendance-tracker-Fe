import React, { useContext } from 'react';
import { UserContext } from '../../context/UserContext';
import AdminNavBar from '../../components/navigation/AdminNavBar';
import AdminStats from '../../components/admin/AdminStats';
import AdminCharts from '../../components/admin/AdminCharts';
import AdminActions from '../../components/admin/AdminActions';

export default function AdminDashboard() {
  const { user, logout } = useContext(UserContext);

  return (
    <div className="admin-dashboard">
      <AdminNavBar user={user} onLogout={logout} />
      
      <div className="container-fluid mt-4">
        <div className="row">
          <div className="col-12">
            <h1 className="mb-4">Admin Dashboard</h1>
            <p className="text-muted">Welcome back, {user?.name || 'Admin'}!</p>
          </div>
        </div>

        {/* Admin Statistics */}
        <div className="row mb-4">
          <div className="col-12">
            <AdminStats />
          </div>
        </div>

        {/* Admin Charts */}
        <div className="row mb-4">
          <div className="col-12">
            <AdminCharts />
          </div>
        </div>

        {/* Admin Actions */}
        <div className="row">
          <div className="col-12">
            <AdminActions />
          </div>
        </div>
      </div>
    </div>
  );
}
