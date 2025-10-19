import React, { useEffect, useState } from 'react';
import { getStudentStatus } from '../../api/users';
export default function AdminStats() {
  const [status,setStatus]=useState();

  useEffect(()=>{
    const getstat = async () => {
      try {
        const response = await getStudentStatus();
        console.log("stat is", response);
        setStatus(response.data);
      } catch (err) {
        console.log(err);
      }
    };
    getstat();
  },[])
  
 
  if (!status) return <div>Loading...</div>
   const stats = [
    {
      title: "Total Students",
      value: status.total_students,
      icon: "fas fa-users",
      color: "primary",
      change: "+12%",
      changeType: "positive",
    },
    {
      title: "Present Today",
      value: status.present_today,
      icon: "fas fa-check-circle",
      color: "success",
      change: "+8%",
      changeType: "positive",
    },
    {
      title: "Absent Today",
      value: status.absent_today,
      icon: "fas fa-times-circle",
      color: "danger",
      change: "-5%",
      changeType: "negative",
    },
    {
      title: "Late Today",
      value: status.late_today,
      icon: "fas fa-clock",
      color: "warning",
      change: "-2%",
      changeType: "negative",
    },
  ];

  return (
    <div className="admin-stats">
      <h3 className="mb-3">Overview Statistics</h3>
   
        <div className="row">
          {stats.map((stat, index) => (
            <div key={index} className="col-xl-3 col-md-6 mb-4">
              <div
                className={`card border-left-${stat.color} shadow h-100 py-2`}
              >
                <div className="card-body">
                  <div className="row no-gutters align-items-center">
                    <div className="col mr-2">
                      <div
                        className={`text-xs font-weight-bold text-${stat.color} text-uppercase mb-1`}
                      >
                        {stat.title}
                      </div>
                      <div className="h5 mb-0 font-weight-bold text-gray-800">
                        {stat.value}
                      </div>
                    </div>
                    <div className="col-auto">
                      <i className={`${stat.icon} fa-2x text-gray-300`}></i>
                    </div>
                  </div>
                  <div className="mt-2">
                    <span
                      className={`badge bg-${
                        stat.changeType === "positive" ? "success" : "danger"
                      } me-2`}
                    >
                      {stat.change}
                    </span>
                    <small className="text-muted">from last month</small>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
     
    </div>
  );
}
