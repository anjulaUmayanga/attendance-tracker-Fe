import React from 'react';
import AdminNavBar from '../components/navigation/AdminNavBar';
import { Outlet } from 'react-router-dom';
import Header from '../pages/Header';
import AdminDashboard from '../pages/admin/AdminDashboard';

export default function AdminLayout() {
  return (
    <div className="layout">
      <AdminNavBar />
      <div className="main-content">
        <Header />
       <main className="p-3">
        <Outlet /> 
      </main>
      </div>
    </div>
  );
}
