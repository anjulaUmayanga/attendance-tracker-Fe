import React, { useState, useEffect } from 'react';
import { PieChart, Pie, Cell } from 'recharts';
import { getAllAttendanceDetails } from '../../api/users';

const StudentAttendance = () => {
  const [attendanceDetails, setAttendanceDetails] = useState(null);
  const [loading, setLoading] = useState(true);

  const presentColor = '#CFCEFF';
  const absentColor = '#FAE27C';

  const getAttendanceDetails = async () => {
    try {
      setLoading(true);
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
    getAttendanceDetails();
  }, []);

  // Calculate attendance percentage from API data
  const overallStats = attendanceDetails?.data?.overall_statistics;
  const attendance = overallStats?.overall_percentage || 0;
  
  // Calculate present and absent percentages
  const totalSessions = overallStats?.total_sessions || 0;
  const presentCount = overallStats?.present || 0;
  const lateCount = overallStats?.late || 0;
  const absentCount = overallStats?.absent || 0;
  
  // Include late as present for the chart
  const presentPercentage = totalSessions > 0 
    ? Math.round(((presentCount + lateCount) / totalSessions) * 100)
    : 0;
  const absentPercentage = 100 - presentPercentage;

  const data = [
    { name: 'Present', value: presentPercentage },
    { name: 'Absent', value: absentPercentage },
  ];

  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '200px' }}>
        <p>Loading...</p>
      </div>
    );
  }

  if (!attendanceDetails || totalSessions === 0) {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
        <p style={{ fontSize: '0.9rem', color: '#888' }}>No attendance data available</p>
      </div>
    );
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
      {/* Legend */}
      <div style={{ 
        display: 'flex', 
        justifyContent: 'space-between', 
        width: '150px', 
        marginBottom: '8px', 
        fontSize: '0.9rem', 
        gap: '16px' 
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
          <div style={{ width: '10px', height: '10px', backgroundColor: presentColor }} />
          <span>Present</span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
          <div style={{ width: '10px', height: '10px', backgroundColor: absentColor }} />
          <span>Absent</span>
        </div>
      </div>

      {/* Donut Chart */}
      <div style={{ position: 'relative', width: '150px', height: '150px' }}>
        <PieChart width={150} height={150}>
          <Pie
            data={data}
            dataKey="value"
            startAngle={90}
            endAngle={-270}
            innerRadius={45}
            outerRadius={70}
            paddingAngle={0}
            stroke="none"
          >
            {data.map((entry, index) => (
              <Cell
                key={`cell-${index}`}
                fill={index === 0 ? presentColor : absentColor}
              />
            ))}
          </Pie>
        </PieChart>
        
        {/* Centered Attendance Text */}
        <div style={{
          position: 'absolute',
          top: '50%',
          left: '50%',
          transform: 'translate(-50%, -50%)',
          fontSize: '1.2rem',
          fontWeight: 'bold'
        }}>
          {presentPercentage}%
        </div>
      </div>

      {/* Additional Stats */}
      <div style={{ 
        marginTop: '12px', 
        fontSize: '0.75rem', 
        color: '#666',
        textAlign: 'center' 
      }}>
        <p style={{ margin: '2px 0' }}>
          Total Sessions: {totalSessions}
        </p>
        <p style={{ margin: '2px 0' }}>
          Present: {presentCount} | Late: {lateCount} | Absent: {absentCount}
        </p>
      </div>
    </div>
  );
};

export default StudentAttendance;