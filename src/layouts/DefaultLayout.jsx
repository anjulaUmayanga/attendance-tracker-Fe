import React, { useContext, useEffect } from 'react';
import Header from '../pages/Header';
import UserNavBar from '../components/navigation/UserNavBar';
import { Outlet, useNavigate } from 'react-router-dom';
import './defaultLayout.css';
import { UserContext } from '../context/UserContext';

export default function DefaultLayout() {
  const { userType } = useContext(UserContext);
  const navigate = useNavigate();

  useEffect(() => {
    // Redirect to login if no user type is set
    if (!userType) {
      navigate('/', { replace: true });
    }
  }, [userType, navigate]);

  // Don't render anything if user is not logged in
  if (!userType) {
    return null;
  }

  return (
    <div className="layout">
      {userType === 'student' && <UserNavBar />}
      <div className="main-content">
        <Header />
        <Outlet />
      </div>
    </div>
  );
}