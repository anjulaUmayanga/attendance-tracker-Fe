import React, { useState, useEffect } from 'react';
import { Clock, MapPin, User, Calendar, BookOpen, GraduationCap, Mail, Phone, Image, School } from 'lucide-react';
import { getAlldetails } from '../../api/users';
import 'bootstrap/dist/css/bootstrap.min.css';

export default function STDTimeTable() {
  const [userDetails, setUserDetails] = useState(null);
  const [loading, setLoading] = useState(true);

  const getUserInfo = async () => {
    try {
      const response = await getAlldetails();
      console.log('User Response: ', response);
      setUserDetails(response.data);
      setLoading(false);
    } catch (error) {
      console.error('Error fetching user details:', error);
      setLoading(false);
    }
  };

  useEffect(() => {
    getUserInfo();
  }, []);

  if (loading) {
    return (
      <div style={{ minHeight: '100vh', backgroundColor: '#f8f9fa' }}>
        <nav className="navbar navbar-dark bg-dark shadow-lg sticky-top" style={{ background: 'linear-gradient(to right, #343a40, #212529)' }}>
          <div className="container-fluid">
            <div className="d-flex align-items-center">
              <GraduationCap size={28} className="me-2" />
              <h1 className="navbar-brand mb-0 h1">My Timetable</h1>
            </div>
          </div>
        </nav>
        <div className="d-flex align-items-center justify-content-center" style={{ height: '400px' }}>
          <div className="text-center">
            <div className="spinner-border text-dark mb-3" role="status" style={{ width: '4rem', height: '4rem' }}>
              <span className="visually-hidden">Loading...</span>
            </div>
            <p className="text-muted">Loading...</p>
          </div>
        </div>
      </div>
    );
  }

  if (!userDetails) {
    return (
      <div style={{ minHeight: '100vh', backgroundColor: '#f8f9fa' }}>
        <nav className="navbar navbar-dark bg-dark shadow-lg sticky-top" style={{ background: 'linear-gradient(to right, #343a40, #212529)' }}>
          <div className="container-fluid">
            <div className="d-flex align-items-center">
              <GraduationCap size={28} className="me-2" />
              <h1 className="navbar-brand mb-0 h1">My Timetable</h1>
            </div>
          </div>
        </nav>
        <div className="d-flex align-items-center justify-content-center" style={{ height: '400px' }}>
          <p className="text-muted">No user data available</p>
        </div>
      </div>
    );
  }

  return (
    <div style={{ minHeight: '100vh', backgroundColor: '#f8f9fa' }}>
   
      {/* Main Content */}
      <div className="container-fluid py-4">
        <div className="container">
          {/* Next Class Card */}
          {userDetails.next_class ? (
            <div className="card shadow-lg mb-4 border-0 text-white" style={{ background: 'linear-gradient(to right, #0d6efd, #6610f2)' }}>
              <div className="card-body p-4">
                <div className="row">
                  <div className="col-lg-10">
                    <div className="d-flex align-items-center gap-2 mb-3 flex-wrap">
                      <span className="badge bg-light bg-opacity-25 text-white">NEXT CLASS</span>
                      <span className="badge bg-warning text-dark">TODAY</span>
                    </div>
                    
                    <h2 className="display-5 fw-bold mb-2">{userDetails.next_class.subject?.name}</h2>
                    <p className="fs-5 mb-4 opacity-75">
                      {userDetails.next_class.subject?.code} • {userDetails.next_class.session_type?.toUpperCase()}
                    </p>
                    
                    <div className="row g-3">
                      <div className="col-md-4">
                        <div className="p-3 rounded bg-light bg-opacity-10">
                          <div className="d-flex align-items-start gap-2">
                            <Clock size={20} className="mt-1 flex-shrink-0" />
                            <div>
                              <p className="mb-1 small opacity-75">Time</p>
                              <p className="mb-0 fw-semibold">
                                {userDetails.next_class.start_time} - {userDetails.next_class.end_time}
                              </p>
                            </div>
                          </div>
                        </div>
                      </div>
                      
                      <div className="col-md-4">
                        <div className="p-3 rounded bg-light bg-opacity-10">
                          <div className="d-flex align-items-start gap-2">
                            <MapPin size={20} className="mt-1 flex-shrink-0" />
                            <div>
                              <p className="mb-1 small opacity-75">Location</p>
                              <p className="mb-0 fw-semibold text-uppercase">{userDetails.next_class.location}</p>
                            </div>
                          </div>
                        </div>
                      </div>
                      
                      <div className="col-md-4">
                        <div className="p-3 rounded bg-light bg-opacity-10">
                          <div className="d-flex align-items-start gap-2">
                            <User size={20} className="mt-1 flex-shrink-0" />
                            <div>
                              <p className="mb-1 small opacity-75">Lecturer</p>
                              <p className="mb-0 fw-semibold">{userDetails.next_class.lecturer?.name}</p>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                  
                  <div className="col-lg-2 d-none d-lg-flex align-items-center justify-content-center">
                    <div className="p-4 rounded-circle bg-light bg-opacity-10">
                      <Calendar size={48} />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <div className="card shadow mb-4 border-0">
              <div className="card-body text-center py-5">
                <Calendar size={48} className="text-muted mb-3" />
                <h5 className="card-title">No upcoming classes</h5>
                <p className="card-text text-muted">You're all caught up for today!</p>
              </div>
            </div>
          )}

          {/* Student Profile Card */}
          <div className="card shadow mb-4 border-0">
            <div className="card-body p-4">
              <div className="row mb-4">
                <div className="col-auto">
                  <div className="rounded-circle d-flex align-items-center justify-content-center text-white display-6 fw-bold shadow" 
                       style={{ 
                         width: '80px', 
                         height: '80px', 
                         background: 'linear-gradient(to bottom right, #0d6efd, #6610f2)' 
                       }}>
                    {userDetails.first_name?.[0]}{userDetails.last_name?.[0]}
                  </div>
                </div>
                <div className="col">
                  <h3 className="mb-2 fw-bold">{userDetails.full_name}</h3>
                  <div className="d-flex align-items-center gap-2 text-muted mb-2">
                    <School size={16} />
                    <span>{userDetails.faculty?.name} ({userDetails.faculty?.code})</span>
                  </div>
                  <div className="d-flex flex-column gap-1">
                    <div className="d-flex align-items-center gap-2 text-muted small">
                      <Mail size={16} />
                      <span>{userDetails.email}</span>
                    </div>
                    <div className="d-flex align-items-center gap-2 text-muted small">
                      <Phone size={16} />
                      <span>{userDetails.mobile_no}</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Quick Stats */}
              <div className="row g-3">
                <div className="col-6 col-md-3">
                  <div className="card border-primary bg-primary bg-opacity-10 text-center">
                    <div className="card-body">
                      <BookOpen size={24} className="text-primary mb-2" />
                      <h3 className="text-primary mb-0">{userDetails.enrolled_courses?.length || 0}</h3>
                      <small className="text-muted">Enrolled</small>
                    </div>
                  </div>
                </div>
                <div className="col-6 col-md-3">
                  <div className="card border-warning bg-warning bg-opacity-10 text-center">
                    <div className="card-body">
                      <Image size={24} className="text-warning mb-2" />
                      <h3 className="text-warning mb-0">{userDetails.images_count || 0}</h3>
                      <small className="text-muted">Images</small>
                    </div>
                  </div>
                </div>
                <div className="col-6 col-md-3">
                  <div className="card border-success bg-success bg-opacity-10 text-center">
                    <div className="card-body">
                      <User size={24} className="text-success mb-2" />
                      <h3 className="text-success mb-0">{userDetails.role?.toUpperCase() || 'N/A'}</h3>
                      <small className="text-muted">Role</small>
                    </div>
                  </div>
                </div>
                <div className="col-6 col-md-3">
                  <div className="card border-danger bg-danger bg-opacity-10 text-center">
                    <div className="card-body">
                      <GraduationCap size={24} className="text-danger mb-2" />
                      <h3 className="text-danger mb-0">{userDetails.teaching_courses?.length || 0}</h3>
                      <small className="text-muted">Teaching</small>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Enrolled/Teaching Courses Grid */}
          <div className="row g-4 mb-4">
            {/* Enrolled Courses */}
            <div className="col-lg-6">
              <div className="card shadow border-0 h-100">
                <div className="card-body">
                  <h5 className="card-title mb-4 d-flex align-items-center gap-2">
                    <BookOpen size={20} className="text-primary" />
                    Enrolled Courses
                  </h5>
                  
                  {userDetails.enrolled_courses && userDetails.enrolled_courses.length > 0 ? (
                    <div className="d-flex flex-column gap-3">
                      {userDetails.enrolled_courses.map((course, idx) => (
                        <div key={idx} className="card border-primary bg-primary bg-opacity-10">
                          <div className="card-body">
                            <h6 className="card-title fw-bold mb-1">{course.name}</h6>
                            <p className="card-text text-muted small mb-0">{course.code}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="text-center py-5">
                      <BookOpen size={48} className="text-muted mb-3" />
                      <p className="text-muted mb-0">No enrolled courses yet</p>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Teaching Courses */}
            <div className="col-lg-6">
              <div className="card shadow border-0 h-100">
                <div className="card-body">
                  <h5 className="card-title mb-4 d-flex align-items-center gap-2">
                    <User size={20} className="text-success" />
                    Teaching Courses
                  </h5>
                  
                  {userDetails.teaching_courses && userDetails.teaching_courses.length > 0 ? (
                    <div className="d-flex flex-column gap-3">
                      {userDetails.teaching_courses.map((course, idx) => (
                        <div key={idx} className="card border-success bg-success bg-opacity-10">
                          <div className="card-body">
                            <h6 className="card-title fw-bold mb-1">{course.name}</h6>
                            <p className="card-text text-muted small mb-0">{course.code}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="text-center py-5">
                      <User size={48} className="text-muted mb-3" />
                      <p className="text-muted mb-0">Not teaching any courses</p>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Uploaded Images Section */}
          {userDetails.images && userDetails.images.length > 0 && (
            <div className="card shadow border-0 mb-4">
              <div className="card-body">
                <h5 className="card-title mb-4 d-flex align-items-center gap-2">
                  <Image size={20} className="text-info" />
                  Recent Uploads ({userDetails.images_count})
                </h5>
                <div className="row g-3">
                  {userDetails.images.map((img, idx) => (
                    <div key={idx} className="col-6 col-md-4 col-lg-3">
                      <div className="border rounded overflow-hidden" style={{ aspectRatio: '1/1' }}>
                        <img 
                          src={img.image_url} 
                          alt={`Upload ${idx + 1}`} 
                          className="w-100 h-100 object-fit-cover"
                          style={{ transition: 'transform 0.3s' }}
                          onMouseEnter={(e) => e.target.style.transform = 'scale(1.1)'}
                          onMouseLeave={(e) => e.target.style.transform = 'scale(1)'}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}