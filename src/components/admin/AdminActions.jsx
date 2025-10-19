import React from 'react';
import { useNavigate } from 'react-router-dom';

export default function AdminActions() {
  const navigate = useNavigate();
  const actions = [
    {
      title: 'Add New Student',
      description: 'Register a new student in the system',
      icon: 'fas fa-user-plus',
      color: 'primary',
      action: '#add-student'
    },
    
    {
      title: 'Manage Courses',
      description: 'Add, edit, or remove courses and subjects',
      icon: 'fas fa-book',
      color: 'info',
      action: '#manage-courses'
    },
    
    {
      title: 'Add New Teacher',
      description: 'Register a new admin in the system',
      icon: 'fas fa-user-plus',
      color: 'primary',
      action: '#add-student'
    },
    {
      title: 'Add Attendance ',
      description: 'Add student Attendance ',
      icon: 'fas fa-database',
      color: 'dark',
      action: '#backup-data'
    }
  ];


  const handleClick=(title)=>{
    if(title ==='Add New Student'){
      navigate('/admin/students');
    }
    else if(title === "Manage Courses"){
      navigate('/admin/timetable');
    }
    else if(title ==="Add New Teacher"){
      navigate('/admin/teachers');
    }
    else if(title ==="Add Attendance"){
      navigate('/admin/attendance');
    }
  }
  return (
    <div className="admin-actions">
      <h3 className="mb-3">Quick Actions</h3>
      <div className="row">
        {actions.map((action, index) => (
          <div key={index} className="col-lg-4 col-md-6 mb-4">
            <div className={`card border-${action.color} shadow h-100`}>
              <div className="card-body text-center">
                <div className={`text-${action.color} mb-3`}>
                  <i className={`${action.icon} fa-3x`}></i>
                </div>
                <h5 className="card-title">{action.title}</h5>
                <p className="card-text text-muted">{action.description}</p>
                <button 
                  className={`btn btn-outline-${action.color}`}
                  onClick={() => handleClick(action.title)}
                >
                  {action.title}
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
