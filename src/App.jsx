import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { UserProvider } from './context/UserContext';
import Login from './components/ui/LoginPage';
import Home from './pages/student/HomePage';
import AdminDashboard from './pages/admin/AdminDashboard';
import DefaultLayout from './layouts/DefaultLayout';
import ProtectedRoute from './components/auth/ProtectedRoute';
import './App.css';
import AdminLayout from './layouts/adminlayout';
import Teachers from './pages/admin/Teachers';
import Students from './pages/admin/Students';
import Attendance from './pages/admin/Attendance';
import TimeTable from './pages/admin/TimeTable';
import STDTimeTable from './pages/student/STDTimeTable';

function App() {
  return (
    <UserProvider>
      <Router>
        <Routes>
          <Route path="/" element={<Login />} />

          {/* Student Routes */}
          <Route
            path="/home"
            element={
              <ProtectedRoute requiredUserType="student">
                <DefaultLayout />
              </ProtectedRoute>
            }
          >
            <Route index element={<Home />} />
            <Route path="timetable" element={<STDTimeTable />} />
          </Route>

          {/* Admin Routes */}
          <Route
            path="/admin"
            element={
              <ProtectedRoute requiredUserType="admin">
                <AdminLayout />
              </ProtectedRoute>
            }
          >
            {/* Default route for /admin */}
            <Route index element={<AdminDashboard />} />

            {/* Other sub-routes */}
            <Route path="students" element={<Students />} />
            <Route path="teachers" element={<Teachers />} />
            <Route path="attendance" element={<Attendance />} />
            <Route path="timetable" element={<TimeTable />} />
            
          </Route>

          {/* Catch all route - redirect to login */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Router>
    </UserProvider>
  );
}

export default App;