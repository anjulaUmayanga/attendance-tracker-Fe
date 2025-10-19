import React, { useContext } from 'react'
import { UserContext } from '../context/UserContext'

function Header() {
  const { userType } = useContext(UserContext);

  return (
    <div className="bg-white p-3 shadow-sm border-bottom">
      <div className="d-flex justify-content-between align-items-center">
        <h4 className="mb-0">Attendance Tracking System</h4>
        <div className="d-flex align-items-center gap-3">
          <span className="badge bg-primary">{userType}</span>
          <span className="text-muted">Welcome!</span>
        </div>
      </div>
    </div>
  )
}

export default Header
