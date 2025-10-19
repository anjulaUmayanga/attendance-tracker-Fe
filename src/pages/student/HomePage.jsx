import React, { useContext, useEffect, useState } from 'react'
import Humaaans from '../../assets/image/Humaaans Sitting.png'
import MyCalendar from '../../components/ui/MyCalendar';
import StudentAttendance from '../../components/charts/StudentAttendace';
import usersIcon from '../../assets/icons/usersicon.svg'
import notification from '../../assets/icons/notification.svg'
import MonthlyAttendanceChart from '../../components/charts/MonthlyAttendanceChart';
import styles from '../../assets/css/StudentHome.module.css';
import { UserContext } from '../../context/UserContext';
import { getAlldetails, getAllAttendanceDetails } from '../../api/users';

function Home() {
  const [date, setDate] = useState(new Date());
  const { user, logout } = useContext(UserContext);
  const [userDetails, setUserDetails] = useState(null);
  const [attendanceDetails, setAttendanceDetails] = useState(null);
  const [loading, setLoading] = useState(true);

  const getUserInfo = async() => {
    try {
      const response = await getAlldetails();
      console.log('User Response: ', response);
      setUserDetails(response);
    } catch (error) {
      console.error('Error fetching user details:', error);
    }
  }

  const getAttendanceDetails = async () => {
    try {
      const response = await getAllAttendanceDetails();
      console.log('Attendance Response:', response);
      setAttendanceDetails(response);
    } catch (error) {
      console.error('Error fetching attendance:', error);
    } finally {
      setLoading(false);
    }
  };
  
  useEffect(() => {
    getUserInfo();
    getAttendanceDetails();
  }, []);

  // Format date helper
  const formatDate = (dateString) => {
    const options = { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' };
    return new Date(dateString).toLocaleDateString('en-US', options);
  };

  // Format time helper
  const formatTime = (timeString) => {
    const [hours, minutes] = timeString.split(':');
    const hour = parseInt(hours);
    const ampm = hour >= 12 ? 'PM' : 'AM';
    const displayHour = hour % 12 || 12;
    return `${displayHour}:${minutes} ${ampm}`;
  };

  // Get attendance statistics
  const overallStats = attendanceDetails?.data?.overall_statistics;
  const weeklyStats = attendanceDetails?.data?.weekly_statistics;
  const recentHistory = attendanceDetails?.data?.recent_history || [];
  const upcomingSessions = attendanceDetails?.data?.upcoming_sessions || [];
  const subjectWiseAttendance = attendanceDetails?.data?.subject_wise_attendance || [];

  // Get next class info
  const nextClass = userDetails?.data?.next_class;

  return (
    <div className={styles.container}>
      {/* First Row */}
      <div className={styles.firstRow}>
        <div className={styles.welcomeCard}>
          <div className={styles.welcomeContent}>
            <h3 className={styles.welcomeTitle}>Hey {user?.first_name || 'Student'}.</h3>
            <p className={styles.welcomeText}>
              Welcome back! We're here to support you on your learning journey.
              Dive into your classes and keep progressing towards your goals.
            </p>
          </div>
          <div className={styles.welcomeImage}>
            <img
              src={Humaaans}
              alt=""
              className={styles.welcomeImg}
            />
          </div>
        </div>
        <div className={styles.attendanceCard}>
          <h5 className={styles.attendanceTitle}>Attendance</h5>
          <StudentAttendance />
        </div>
        <div className={styles.calendarCard}>
          <MyCalendar />
        </div>
      </div>

      {/* Second Row */}
      <div className={styles.secondRow}>
        {/* Personal Details */}
        <div className={styles.personalDetailsCard}>
          <h6 className={styles.personalDetailsTitle}>Personal Details</h6>
          <div className={styles.personalDetailsContent}>
            <img
              src={userDetails?.data?.photo || Humaaans}
              alt=""
              className={styles.profileImage}
            />
            <div className={styles.personalInfo}>
              <p className={styles.infoLabel}>Name</p>
              <p className={styles.infoValue}>{userDetails?.data?.full_name || user?.name || "N/A"}</p>
              <p className={styles.infoLabelSpaced}>Faculty</p>
              <p className={styles.infoValue}>{userDetails?.data?.faculty?.name || "N/A"}</p>
            </div>
          </div>
        </div>

        {/* Attendance Percentage */}
        <div className={styles.attendancePercentCard}>
          <div className={styles.attendancePercentContent}>
            <img src={usersIcon} alt="" />
            <h6 className={styles.attendancePercentValue}>
              {overallStats?.overall_percentage || 0}%
            </h6>
          </div>
          <p className={styles.attendancePercentLabel}>Overall Attendance</p>
          {weeklyStats && (
            <p style={{ fontSize: '11px', color: '#666', marginTop: '8px' }}>
              This week: {weeklyStats.percentage}%
            </p>
          )}
        </div>

        {/* Upcoming Class */}
        <div className={styles.upcomingClassCard}>
          <p className={styles.upcomingTitle}>Upcoming Class</p>
          <div className={styles.upcomingContent}>
            <div className={styles.upcomingIcon}>
              <img
                src={notification}
                alt=""
                className={styles.upcomingIconImg}
              />
            </div>
            {nextClass ? (
              <div className={styles.upcomingTextContent}>
                <p className={styles.upcomingSubject}>
                  {nextClass.subject.name} ({nextClass.session_type})
                </p>
                <p className={styles.upcomingDescription}>
                  Your next {nextClass.session_type} is scheduled for {formatDate(nextClass.date)} 
                  {' '}at {formatTime(nextClass.start_time)} in {nextClass.location}.
                  {nextClass.lecturer && ` Lecturer: ${nextClass.lecturer.name}`}
                </p>
              </div>
            ) : (
              <div className={styles.upcomingTextContent}>
                <p className={styles.upcomingSubject}>No Upcoming Classes</p>
                <p className={styles.upcomingDescription}>
                  You don't have any classes scheduled at the moment. Check back later!
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Timetable - Fixed height with scroll */}
        <div className={styles.timetableCard}>
          <p className={styles.timetableDate}>
            Upcoming Timetable ({upcomingSessions.length})
          </p>
          <hr className={styles.timetableDivider} />
          <div className={`${styles.timetableContent} ${styles.customScrollbar}`}>
            {upcomingSessions.length > 0 ? (
              upcomingSessions.map((session) => (
                <div key={session.id} className={styles.timetableItem} style={{ marginBottom: '12px' }}>
                  <p className={styles.timetableSubject} style={{ fontWeight: '600', fontSize: '13px' }}>
                    {session.subject.name} ({session.subject.code})
                  </p>
                  <p className={styles.timetableDetails} style={{ fontSize: '11px', color: '#666', marginTop: '2px' }}>
                    {session.session_type.charAt(0).toUpperCase() + session.session_type.slice(1)} • 
                    {' '}{formatDate(session.date)}
                  </p>
                  <p className={styles.timetableDetails} style={{ fontSize: '11px', color: '#666' }}>
                    ⏰ {formatTime(session.start_time)} - {formatTime(session.end_time)} ({session.duration_minutes} min)
                  </p>
                  <p className={styles.timetableLocation} style={{ fontSize: '11px', color: '#888', marginTop: '2px' }}>
                    📍 {session.location}
                    {session.lecturer && ` • 👨‍🏫 ${session.lecturer.name}`}
                  </p>
                </div>
              ))
            ) : (
              <p className={styles.timetableItem}>
                No upcoming sessions scheduled
              </p>
            )}
          </div>
        </div>
      </div>

      {/* Third Row - Statistics */}
      <div className={styles.thirdRow}>
        <div className={styles.monthlyChartCard}>
          <h5 className={styles.monthlyChartTitle}>Monthly Attendance</h5>
          <MonthlyAttendanceChart attendanceData={attendanceDetails?.data?.monthly_attendance} />
        </div>
        <div className={styles.statCard}>
          <h6 className={`${styles.statTitle} ${styles.statTitlePresent}`}>Present</h6>
          <p className={`${styles.statValue} ${styles.statValuePresent}`}>
            {overallStats?.present || 0}
          </p>
        </div>
        <div className={styles.statCard}>
          <h6 className={`${styles.statTitle} ${styles.statTitleLate}`}>Late</h6>
          <p className={`${styles.statValue} ${styles.statValueLate}`}>
            {overallStats?.late || 0}
          </p>
        </div>
        <div className={styles.statCardLast}>
          <h6 className={`${styles.statTitle} ${styles.statTitleAbsent}`}>Absent</h6>
          <p className={`${styles.statValue} ${styles.statValueAbsent}`}>
            {overallStats?.absent || 0}
          </p>
        </div>
      </div>

      {/* New Row - Subject-wise Attendance */}
      {subjectWiseAttendance.length > 0 && (
        <div className={styles.fourthRow} style={{ marginBottom: '20px' }}>
          <h5 className={styles.tableTitle}>Subject-wise Attendance</h5>
          <div className={styles.tableContainer}>
            <table className={styles.attendanceTable}>
              <thead>
                <tr>
                  <th className={styles.tableHeader}>Subject</th>
                  <th className={styles.tableHeader}>Code</th>
                  <th className={styles.tableHeader}>Total</th>
                  <th className={styles.tableHeader}>Present</th>
                  <th className={styles.tableHeader}>Late</th>
                  <th className={styles.tableHeader}>Absent</th>
                  <th className={styles.tableHeader}>Percentage</th>
                </tr>
              </thead>
              <tbody>
                {subjectWiseAttendance.map((subject) => (
                  <tr key={subject.subject_id}>
                    <td className={styles.tableCell}>{subject.subject_name}</td>
                    <td className={styles.tableCell}>{subject.subject_code}</td>
                    <td className={styles.tableCell}>{subject.total}</td>
                    <td className={styles.tableCell}>{subject.present}</td>
                    <td className={styles.tableCell}>{subject.late}</td>
                    <td className={styles.tableCell}>{subject.absent}</td>
                    <td className={styles.tableCell}>
                      <span 
                        className={`${styles.statusBadge} ${
                          subject.percentage >= 80 ? styles.statusPresent :
                          subject.percentage >= 60 ? styles.statusLate :
                          styles.statusAbsent
                        }`}
                      >
                        {subject.percentage}%
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Attendance History Table */}
      <div className={styles.fourthRow}>
        <h5 className={styles.tableTitle}>Attendance History</h5>
        <div className={styles.tableContainer}>
          {loading ? (
            <p style={{ textAlign: 'center', padding: '20px', color: '#666' }}>Loading attendance history...</p>
          ) : recentHistory.length > 0 ? (
            <table className={styles.attendanceTable}>
              <thead>
                <tr>
                  <th className={styles.tableHeader}>Date</th>
                  <th className={styles.tableHeader}>Subject</th>
                  <th className={styles.tableHeader}>Session Type</th>
                  <th className={styles.tableHeader}>Time</th>
                  <th className={styles.tableHeader}>Location</th>
                  <th className={styles.tableHeader}>Status</th>
                  <th className={styles.tableHeader}>Method</th>
                </tr>
              </thead>
              <tbody>
                {recentHistory.map((record) => (
                  <tr key={record.id}>
                    <td className={styles.tableCell}>{formatDate(record.date)}</td>
                    <td className={styles.tableCell}>
                      {record.subject.name}
                      <br />
                      <span style={{ fontSize: '11px', color: '#888' }}>
                        {record.subject.code}
                      </span>
                    </td>
                    <td className={styles.tableCell}>
                      {record.session_type.charAt(0).toUpperCase() + record.session_type.slice(1)}
                    </td>
                    <td className={styles.tableCell}>
                      {formatTime(record.start_time)} - {formatTime(record.end_time)}
                    </td>
                    <td className={styles.tableCell}>{record.location}</td>
                    <td className={styles.tableCell}>
                      <span 
                        className={`${styles.statusBadge} ${
                          record.status === 'present' ? styles.statusPresent :
                          record.status === 'late' ? styles.statusLate :
                          styles.statusAbsent
                        }`}
                      >
                        {record.status.charAt(0).toUpperCase() + record.status.slice(1)}
                      </span>
                      {record.confidence_score && (
                        <span style={{ fontSize: '10px', color: '#888', display: 'block', marginTop: '2px' }}>
                          {Math.round(record.confidence_score * 100)}% confidence
                        </span>
                      )}
                    </td>
                    <td className={styles.tableCell}>
                      <span style={{ 
                        fontSize: '11px',
                        padding: '2px 6px',
                        borderRadius: '4px',
                        backgroundColor: record.capture_method === 'ml' ? '#e3f2fd' : '#fff3e0',
                        color: record.capture_method === 'ml' ? '#1976d2' : '#f57c00'
                      }}>
                        {record.capture_method === 'ml' ? '🤖 ML' : '✍️ Manual'}
                      </span>
                      {record.notes && (
                        <span style={{ fontSize: '10px', color: '#888', display: 'block', marginTop: '4px' }}>
                          {record.notes}
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <p style={{ textAlign: 'center', padding: '20px', color: '#666' }}>
              No attendance history available
            </p>
          )}
        </div>
      </div>
    </div>
  );
}

export default Home