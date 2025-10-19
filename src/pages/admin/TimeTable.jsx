import React, { useState, useEffect } from 'react';
import { Plus, Calendar, Clock, MapPin, User, BookOpen, Pencil, Trash, Users } from 'lucide-react';
import { IoIosArrowBack } from 'react-icons/io';
import { addSessions, addSubjects, deleteSession, getSessions, getSubjects } from '../../api/sessions';
import { getUsersbyRole } from '../../api/users';

export default function TimeTable() {
  const [sessions, setSessions] = useState([]);
  const [subjects, setSubjects] = useState([]);
  const [teachers, setTeachers] = useState([]);
  const [students, setStudents] = useState([]);
  const [showAddForm, setShowAddForm] = useState(false);
  const [showEditForm, setShowEditForm] = useState(false);
  const [showAddSubjectForm, setShowAddSubjectForm] = useState(false);
  const [editingSessionId, setEditingSessionId] = useState(null);
  const [loading, setLoading] = useState(false);

  // Form state for adding/editing sessions
  const [sessionForm, setSessionForm] = useState({
    subject: '',
    session_type: 'lecture',
    date: '',
    start_time: '',
    duration_minutes: 60,
    location: '',
    lecturer: '',
    students: [] // Array of selected student IDs
  });

  // Form state for adding subjects
  const [subjectForm, setSubjectForm] = useState({
    name: '',
    code: ''
  });

  useEffect(() => {
    const loadSubjects = async () => {
      const subjectsData = await getSubjects();
      console.log('Fetched subjects:', subjectsData);
      setSubjects(subjectsData.data);
    };

    loadSubjects();

    const getAdmins = () => {
      getUsersbyRole('admin').then((res) => {
        if (res) {
          setTeachers(res);
        }
      }).catch((err) => {
        console.log('cant get admins');
      })
    }
    getAdmins();

    const getStudents = () => {
      getUsersbyRole('student').then((res) => {
        if (res) {
          setStudents(res);
        }
      }).catch((err) => {
        console.log('cant get students');
      })
    }
    getStudents();
    
    const loadSessions = async () => {
      setLoading(true);
      const response = await getSessions();
      console.log('Fetched sessions:', response);
      setSessions(response.data);
      setLoading(false);
    }

    loadSessions();
  }, []);

  const calculateEndTime = (startTime, duration) => {
    const [hours, minutes] = startTime.split(':').map(Number);
    const startMinutes = hours * 60 + minutes;
    const endMinutes = startMinutes + duration;
    const endHours = Math.floor(endMinutes / 60);
    const endMins = endMinutes % 60;
    return `${endHours.toString().padStart(2, '0')}:${endMins.toString().padStart(2, '0')}`;
  };

  const handleAddSession = () => {
    setShowAddForm(true);
    setSessionForm({
      subject: '',
      session_type: 'lecture',
      date: '',
      start_time: '',
      duration_minutes: 60,
      location: '',
      lecturer: '',
      students: []
    });
  };

  const handleAddSubject = () => {
    setShowAddSubjectForm(true);
    setSubjectForm({
      name: '',
      code: ''
    });
  };

  const handleEditSession = (sessionId) => {
    const session = sessions.find(s => s.id === sessionId);
    if (session) {
      setEditingSessionId(sessionId);
      setSessionForm({
        subject: session.subject.id || '',
        session_type: session.session_type,
        date: session.date,
        start_time: session.start_time,
        duration_minutes: session.duration_minutes,
        location: session.location,
        lecturer: session.lecturer.id || '',
        students: session.students ? session.students.map(s => s.id) : []
      });
      setShowEditForm(true);
    }
  };

  const handleStudentSelection = (studentId) => {
    setSessionForm(prev => ({
      ...prev,
      students: prev.students.includes(studentId)
        ? prev.students.filter(id => id !== studentId)
        : [...prev.students, studentId]
    }));
  };

  const handleSelectAllStudents = () => {
    setSessionForm(prev => ({
      ...prev,
      students: prev.students.length === students.length ? [] : students.map(s => s.id)
    }));
  };

  const handleSubmitSession = () => {
    const selectedSubject = subjects.find(s => s.id == sessionForm.subject);
    console.log('Selected Subject:', selectedSubject);
    const selectedLecturer = teachers.find(t => t.id == sessionForm.lecturer);
    console.log('Selected Subject:', selectedSubject);
    const lecturer = selectedLecturer.id;
    const subject = selectedSubject.id;
    console.log('subject id:', subject);
    

    if (!selectedSubject || !selectedLecturer || !sessionForm.date || !sessionForm.start_time || !sessionForm.location) {
      alert('Please fill in all required fields');
      return;
    }

    const endTime = calculateEndTime(sessionForm.start_time, sessionForm.duration_minutes);

    const newSession = {
      subject: subject,
      session_type: sessionForm.session_type,
      date: sessionForm.date,
      start_time: sessionForm.start_time,
      duration_minutes: sessionForm.duration_minutes,
      location: sessionForm.location,
      lecturer: lecturer,
      students: sessionForm.students, // Include selected students
      end_time: endTime
    };
    console.log('session details are: ',newSession)
    const response = addSessions(newSession);
    console.log('Response from addSessions:', response);  

    if (showEditForm) {
      setSessions(prev => prev.map(session => 
        session.id === editingSessionId ? newSession : session
      ));
      setShowEditForm(false);
      setEditingSessionId(null);
    } else {
      setSessions(prev => [newSession, ...prev]);
      setShowAddForm(false);
    }

    setSessionForm({
      subject: '',
      session_type: 'lecture',
      date: '',
      start_time: '',
      duration_minutes: 60,
      location: '',
      lecturer: '',
      students: []
    });
  };

  const handleSubmitSubject = () => {
    if (!subjectForm.name.trim() || !subjectForm.code.trim()) {
      alert('Please fill in both subject name and code');
      return;
    }

    const data = {
      name: subjectForm.name.trim(),
      code: subjectForm.code.trim().toUpperCase()
    };
    console.log('New Subject Data:', data);
    const response = addSubjects(data);
    console.log('Response from addSubjects:', response);
    if(response){
        setShowAddSubjectForm(false);
        setSubjects(prev => [...prev, data]);
        setSubjectForm({
          name: '',
          code: ''
        });
    }
   
  };

  const handleDeleteSession = (sessionId) => {
    if (window.confirm("Are you sure you want to delete this session?")) {
        const response = deleteSession(sessionId);
      setSessions(prev => prev.filter(session => session.id !== sessionId));
    }
  };

  const getSessionTypeColor = (type) => {
    switch (type) {
      case 'lecture': return 'badge bg-primary';
      case 'tutorial': return 'badge bg-success';
      case 'lab': return 'badge bg-warning text-dark';
      default: return 'badge bg-secondary';
    }
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      weekday: 'short',
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  // Student selection component
  const StudentSelector = () => (
    <div className="col-md-12 mb-3">
      <label className="form-label fw-semibold">Students</label>
      <div className="card">
        <div className="card-header d-flex justify-content-between align-items-center py-2">
          <span className="fw-semibold">
            Select Students ({sessionForm.students.length} of {students.length} selected)
          </span>
          <button
            type="button"
            className="btn btn-sm btn-outline-primary"
            onClick={handleSelectAllStudents}
          >
            {sessionForm.students.length === students.length ? 'Deselect All' : 'Select All'}
          </button>
        </div>
        <div className="card-body p-2" style={{ maxHeight: '200px', overflowY: 'auto' }}>
          {students.length > 0 ? (
            <div className="row">
              {students.map(student => (
                <div key={student.id} className="col-md-6 mb-2">
                  <div className="form-check">
                    <input
                      className="form-check-input"
                      type="checkbox"
                      id={`student-${student.id}`}
                      checked={sessionForm.students.includes(student.id)}
                      onChange={() => handleStudentSelection(student.id)}
                    />
                    <label className="form-check-label" htmlFor={`student-${student.id}`}>
                      <div className="d-flex align-items-center">
                        <div className="avatar me-2">
                          <div
                            className="bg-info rounded-circle d-flex align-items-center justify-content-center text-white"
                            style={{
                              width: "24px",
                              height: "24px",
                              fontSize: "12px",
                            }}
                          >
                            {student.first_name?.charAt(0) || student.username?.charAt(0)}
                          </div>
                        </div>
                        <div>
                          <small className="fw-semibold">
                            {student.first_name} {student.last_name}
                          </small>
                          <div className="text-muted" style={{ fontSize: '11px' }}>
                            @{student.username}
                          </div>
                        </div>
                      </div>
                    </label>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center text-muted">
              <Users size={24} className="mb-2" />
              <div>No students available</div>
            </div>
          )}
        </div>
      </div>
    </div>
  );

  // Show Add Subject Form
  if (showAddSubjectForm) {
    return (
      <>
        <div className='d-flex flex-row gap-3 mb-4'>
          <button className='btn btn-light' onClick={() => setShowAddSubjectForm(false)}>
            <IoIosArrowBack />
          </button>
          <h2>Add New Subject</h2>
        </div>
        
        <div className="card">
          <div className="card-body">
            <div className="row">
              <div className="col-md-6 mb-3">
                <label className="form-label fw-semibold">Subject Name <span className="text-danger">*</span></label>
                <input
                  type="text"
                  value={subjectForm.name}
                  onChange={(e) => setSubjectForm({ ...subjectForm, name: e.target.value })}
                  className="form-control"
                  placeholder="e.g., Computer Science, Mathematics"
                  required
                />
              </div>

              <div className="col-md-6 mb-3">
                <label className="form-label fw-semibold">Subject Code <span className="text-danger">*</span></label>
                <input
                  type="text"
                  value={subjectForm.code}
                  onChange={(e) => setSubjectForm({ ...subjectForm, code: e.target.value.toUpperCase() })}
                  className="form-control"
                  placeholder="e.g., CS101, MATH101"
                  style={{ textTransform: 'uppercase' }}
                  required
                />
              </div>
            </div>

            <div className="d-flex gap-2">
              <button onClick={handleSubmitSubject} className="btn btn-primary">
                <BookOpen size={16} className="me-1" />
                Add Subject
              </button>
              <button onClick={() => setShowAddSubjectForm(false)} className="btn btn-secondary">
                Cancel
              </button>
            </div>
          </div>
        </div>
      </>
    );
  }

  // Show Add Session Form
  if (showAddForm) {
    return (
      <>
        <div className='d-flex flex-row gap-3 mb-4'>
          <button className='btn btn-light' onClick={() => setShowAddForm(false)}>
            <IoIosArrowBack />
          </button>
          <h2>Add New Session</h2>
        </div>
        
        <div className="card">
          <div className="card-body">
            <div className="row">
              <div className="col-md-6 mb-3">
                <label className="form-label fw-semibold">Subject <span className="text-danger">*</span></label>
                <select
                  value={sessionForm.subject}
                  onChange={(e) => setSessionForm({ ...sessionForm, subject: e.target.value })}
                  className="form-select"
                  required
                >
                  <option value="">Select subject...</option>
                  {subjects.map(subject => (
                    <option key={subject.id} value={subject.id}>
                      {subject.name} ({subject.code})
                    </option>
                  ))}
                </select>
              </div>

              <div className="col-md-6 mb-3">
                <label className="form-label fw-semibold">Session Type</label>
                <select
                  value={sessionForm.session_type}
                  onChange={(e) => setSessionForm({ ...sessionForm, session_type: e.target.value })}
                  className="form-select"
                >
                  <option value="lecture">Lecture</option>
                  <option value="tutorial">Tutorial</option>
                  <option value="lab">Lab</option>
                </select>
              </div>

              <div className="col-md-6 mb-3">
                <label className="form-label fw-semibold">Date <span className="text-danger">*</span></label>
                <input
                  type="date"
                  value={sessionForm.date}
                  onChange={(e) => setSessionForm({ ...sessionForm, date: e.target.value })}
                  className="form-control"
                  required
                />
              </div>

              <div className="col-md-6 mb-3">
                <label className="form-label fw-semibold">Start Time <span className="text-danger">*</span></label>
                <input
                  type="time"
                  value={sessionForm.start_time}
                  onChange={(e) => setSessionForm({ ...sessionForm, start_time: e.target.value })}
                  className="form-control"
                  required
                />
              </div>

              <div className="col-md-6 mb-3">
                <label className="form-label fw-semibold">Duration (minutes)</label>
                <input
                  type="number"
                  value={sessionForm.duration_minutes}
                  onChange={(e) => setSessionForm({ ...sessionForm, duration_minutes: parseInt(e.target.value) })}
                  className="form-control"
                  min="30"
                  max="240"
                  step="15"
                />
              </div>

              <div className="col-md-6 mb-3">
                <label className="form-label fw-semibold">Location <span className="text-danger">*</span></label>
                <input
                  type="text"
                  value={sessionForm.location}
                  onChange={(e) => setSessionForm({ ...sessionForm, location: e.target.value })}
                  className="form-control"
                  placeholder="e.g., Room A101, Lab 2, Auditorium"
                  required
                />
              </div>

              <div className="col-md-12 mb-3">
                <label className="form-label fw-semibold">Lecturer <span className="text-danger">*</span></label>
                <select
                  value={sessionForm.lecturer}
                  onChange={(e) => setSessionForm({ ...sessionForm, lecturer: e.target.value })}
                  className="form-select"
                  required
                >
                  <option value="">Select lecturer...</option>
                  {teachers.map(teacher => (
                    <option key={teacher.id} value={teacher.id}>
                      {teacher.first_name} {teacher.last_name} (@{teacher.username})
                    </option>
                  ))}
                </select>
              </div>

              <StudentSelector />
            </div>

            <div className="d-flex gap-2">
              <button onClick={handleSubmitSession} className="btn btn-primary">
                Add Session
              </button>
              <button onClick={() => setShowAddForm(false)} className="btn btn-secondary">
                Cancel
              </button>
            </div>
          </div>
        </div>
      </>
    );
  }

  // Show Edit Session Form
  if (showEditForm) {
    return (
      <>
        <div className='d-flex flex-row gap-3 mb-4'>
          <button className='btn btn-light' onClick={() => {
            setShowEditForm(false);
            setEditingSessionId(null);
          }}>
            <IoIosArrowBack />
          </button>
          <h2>Edit Session</h2>
        </div>
        
        <div className="card">
          <div className="card-body">
            <div className="row">
              <div className="col-md-6 mb-3">
                <label className="form-label fw-semibold">Subject <span className="text-danger">*</span></label>
                <select
                  value={sessionForm.subject}
                  onChange={(e) => setSessionForm({ ...sessionForm, subject: e.target.value })}
                  className="form-select"
                  required
                >
                  <option value="">Select subject...</option>
                  {subjects.map(subject => (
                    <option key={subject.id} value={subject.id}>
                      {subject.name} ({subject.code})
                    </option>
                  ))}
                </select>
              </div>

              <div className="col-md-6 mb-3">
                <label className="form-label fw-semibold">Session Type</label>
                <select
                  value={sessionForm.session_type}
                  onChange={(e) => setSessionForm({ ...sessionForm, session_type: e.target.value })}
                  className="form-select"
                >
                  <option value="lecture">Lecture</option>
                  <option value="tutorial">Tutorial</option>
                  <option value="lab">Lab</option>
                </select>
              </div>

              <div className="col-md-6 mb-3">
                <label className="form-label fw-semibold">Date <span className="text-danger">*</span></label>
                <input
                  type="date"
                  value={sessionForm.date}
                  onChange={(e) => setSessionForm({ ...sessionForm, date: e.target.value })}
                  className="form-control"
                  required
                />
              </div>

              <div className="col-md-6 mb-3">
                <label className="form-label fw-semibold">Start Time <span className="text-danger">*</span></label>
                <input
                  type="time"
                  value={sessionForm.start_time}
                  onChange={(e) => setSessionForm({ ...sessionForm, start_time: e.target.value })}
                  className="form-control"
                  required
                />
              </div>

              <div className="col-md-6 mb-3">
                <label className="form-label fw-semibold">Duration (minutes)</label>
                <input
                  type="number"
                  value={sessionForm.duration_minutes}
                  onChange={(e) => setSessionForm({ ...sessionForm, duration_minutes: parseInt(e.target.value) })}
                  className="form-control"
                  min="30"
                  max="240"
                  step="15"
                />
              </div>

              <div className="col-md-6 mb-3">
                <label className="form-label fw-semibold">Location <span className="text-danger">*</span></label>
                <input
                  type="text"
                  value={sessionForm.location}
                  onChange={(e) => setSessionForm({ ...sessionForm, location: e.target.value })}
                  className="form-control"
                  placeholder="e.g., Room A101, Lab 2, Auditorium"
                  required
                />
              </div>

              <div className="col-md-12 mb-3">
                <label className="form-label fw-semibold">Lecturer <span className="text-danger">*</span></label>
                <select
                  value={sessionForm.lecturer}
                  onChange={(e) => setSessionForm({ ...sessionForm, lecturer: e.target.value })}
                  className="form-select"
                  required
                >
                  <option value="">Select lecturer...</option>
                  {teachers.map(teacher => (
                    <option key={teacher.id} value={teacher.id}>
                      {teacher.first_name} {teacher.last_name} (@{teacher.username})
                    </option>
                  ))}
                </select>
              </div>

              <StudentSelector />
            </div>

            <div className="d-flex gap-2">
              <button onClick={handleSubmitSession} className="btn btn-primary">
                Update Session
              </button>
              <button onClick={() => {
                setShowEditForm(false);
                setEditingSessionId(null);
              }} className="btn btn-secondary">
                Cancel
              </button>
            </div>
          </div>
        </div>
      </>
    );
  }

  return (
    <div className="container mt-4">
      {/* Header with Actions */}
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h2>Sessions Management</h2>
        <div className='d-flex flex-row gap-2'>
          <button className="btn btn-primary" onClick={handleAddSession}>
            <Plus size={16} className="me-1" />
            Add Session
          </button>
          <button className="btn btn-success" onClick={handleAddSubject}>
            <BookOpen size={16} className="me-1" />
            Add Subject
          </button>
        </div>
      </div>

      {/* Sessions Table */}
      <div className="table-responsive">
        <table className="table table-striped table-hover">
          <thead className="table-dark">
            <tr>
              <th scope="col">No</th>
              <th scope="col">Subject</th>
              <th scope="col">Type</th>
              <th scope="col">Date</th>
              <th scope="col">Time</th>
              <th scope="col">Duration</th>
              <th scope="col">Location</th>
              <th scope="col">Lecturer</th>
              <th scope="col">Students</th>
              <th scope="col">Actions</th>
            </tr>
          </thead>
          <tbody>
            {sessions && sessions.length > 0 ? (
              sessions.map((session, index) => (
                <tr key={session.id}>
                  <td>{index + 1}</td>
                  <td>
                    <div className="d-flex align-items-center">
                      <div className="avatar me-2">
                        <div
                          className="bg-primary rounded-circle d-flex align-items-center justify-content-center text-white"
                          style={{
                            width: "32px",
                            height: "32px",
                            fontSize: "14px",
                          }}
                        >
                          {session.subject.code}
                        </div>
                      </div>
                      <div>
                        <div className="fw-semibold">
                          {session.subject.name}
                        </div>
                        <small className="text-muted">
                          {session.subject.code}
                        </small>
                      </div>
                    </div>
                  </td>
                  <td>
                    <span className={getSessionTypeColor(session.session_type)}>
                      {session.session_type.charAt(0).toUpperCase() +
                        session.session_type.slice(1)}
                    </span>
                  </td>
                  <td>
                    <span className="badge bg-info text-dark">
                      {formatDate(session.date)}
                    </span>
                  </td>
                  <td>
                    <div>
                      <strong>{session.start_time}</strong>
                      <small className="text-muted d-block">
                        to {session.end_time}
                      </small>
                    </div>
                  </td>
                  <td>
                    <span className="badge bg-secondary">
                      {session.duration_minutes} min
                    </span>
                  </td>
                  <td>
                    <div className="d-flex align-items-center">
                      <MapPin size={14} className="me-1 text-muted" />
                      {session.location}
                    </div>
                  </td>
                  <td>
                    <div className="d-flex align-items-center">
                      <div className="avatar me-2">
                        
                      </div>
                      <div>
                        <small className="fw-semibold">
                          {session.lecturer.username}
                        </small>
                      </div>
                    </div>
                  </td>
                  <td>
                    <div className="d-flex align-items-center">
                      <Users size={14} className="me-1 text-muted" />
                      <span className="badge bg-info">
                        {session.students_count || session.students?.length || 0} students
                      </span>
                    </div>
                  </td>
                  <td>
                    <div className="btn-group" role="group">
                      <button
                        className="btn btn-sm btn-outline-primary"
                        onClick={() => handleEditSession(session.id)}
                        title="Edit session"
                      >
                        <Pencil size={16} />
                      </button>
                      <button
                        className="btn btn-sm btn-outline-danger"
                        onClick={() => handleDeleteSession(session.id)}
                        title="Delete session"
                      >
                        <Trash size={16} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan="10" className="text-center py-4">
                  {sessions === null ? (
                    <div className="d-flex justify-content-center">
                      <div
                        className="spinner-border text-primary"
                        role="status"
                      >
                        <span className="visually-hidden">Loading...</span>
                      </div>
                    </div>
                  ) : (
                    <div className="text-muted">
                      <Calendar
                        size={48}
                        className="d-block mx-auto mb-2 text-muted"
                      />
                      No sessions found
                    </div>
                  )}
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {sessions && sessions.length > 0 && (
        <div className="d-flex justify-content-between align-items-center mt-3">
          <small className="text-muted">
            Showing {sessions.length} session{sessions.length !== 1 ? "s" : ""}
          </small>
        </div>
      )}
    </div>
  );
}