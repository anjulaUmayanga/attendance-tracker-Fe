import React, { useContext } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import './userNavbar.css'; 
import logo from '../../assets/image/logo.png'
import home from '../../assets/icons/home.svg'
import calendar from '../../assets/icons/calendar.svg'
import setting from '../../assets/icons/setting.svg'
import logout from '../../assets/icons/logout.svg'
import { UserContext } from '../../context/UserContext';
import { FaGraduationCap, FaUsers } from 'react-icons/fa';
import { CiHome, CiSettings } from 'react-icons/ci';
import { SlCalender } from 'react-icons/sl';

export default function AdminNavBar() {
  const location = useLocation();
  const navigate = useNavigate();
  const { setUserType } = useContext(UserContext);
  
  const isActive = (path) => {
    return location.pathname === path;
  };

  const handleLogout = () => {
    setUserType(null);
    navigate('/', { replace: true });
  };

  return (
    <div
      className="user-navbar d-flex flex-column p-4 mt-1 mb-1 m-1"
      style={{ borderRadius: "16px" }}
    >
      <h3 className="text-white mb-4 d-flex flex-row gap-2 align-items-center">
        <img src={logo} alt="Logo" />
        AttendFlow
      </h3>
      
      <div className="nav-links flex-grow-1">
        <Link
          to="/admin"
          className={`nav-link  mb-2 d-flex flex-row gap-3 align-items-center  ${isActive('/admin') ? 'bg-white text-black' : 'text-white'}`}
        >
          <CiHome />
          Dashboard
        </Link>
        <Link
          to="/admin/teachers"
          className={`nav-link  mb-2 d-flex flex-row gap-3 align-items-center  ${isActive('/admin/teachers') ? 'bg-white text-black' : 'text-white'}`}
        >
          
          <FaGraduationCap />
          Teachers
        </Link>
        
        <Link
           to="/admin/students"
          className={`nav-link  mb-2 d-flex flex-row gap-3 align-items-center  ${isActive('/admin/students') ? 'bg-white text-black' : 'text-white'}`}
        >
          <FaUsers />
          Students
        </Link>
        <Link
           to="/admin/attendance"
          className={`nav-link  mb-2 d-flex flex-row gap-3 align-items-center  ${isActive('/admin/attendance') ? 'bg-white text-black' : 'text-white'} `}
        >
          <FaUsers />
          Attendance
        </Link>
        
        <Link
          to="/admin/timetable"
          className={`nav-link  mb-2 d-flex flex-row gap-3 align-items-center hover:text-black ${isActive('/admin/timetable') ? 'bg-white text-black' : 'text-white'}`}
        >
          <SlCalender />
          Time Table
        </Link>
        
        
      </div>
      
      <div className="nav-bottom">
        <button
          onClick={handleLogout}
          className="nav-link text-white d-flex flex-row gap-3 align-items-center logout-btn"
        >
          <img src={logout} alt="Logout" />
          Logout
        </button>
      </div>
    </div>
  );
}