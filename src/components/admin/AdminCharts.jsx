import React, { useEffect, useState } from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, BarChart, Bar, PieChart, Pie, Cell } from 'recharts';
import { getStudentStatus } from '../../api/users';
import { getFaculty } from '../../api/sessions';

export default function AdminCharts() {
  const [status, setStatus] = useState(null);
  const [facultyData, setFacultyData] = useState([]);

  useEffect(() => {
    const fetchStatus = async () => {
      try {
        const response = await getStudentStatus();
        const facRes = await getFaculty(); // should return { success: true, data: [...] }
        setStatus(response.data);

        // Map faculties to Pie chart data
        const colors = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#A569BD', '#FF6699'];
        const mappedFaculty = facRes.data.map((fac, index) => ({
          name: fac.name,
          value: fac.statistics.total_students || 0,
          color: colors[index % colors.length],
        }));
        setFacultyData(mappedFaculty);

      } catch (err) {
        console.error(err);
      }
    };
    fetchStatus();
  }, []);

  if (!status || !facultyData.length) return <div>Loading...</div>;

  const weeklyData = status.attendance_trend_7_days.map(day => ({
    day: day.day.slice(0, 3),
    present: day.total_records ? Math.round(day.attendance_rate * day.total_records / 100) : 0,
    absent: day.total_records ? day.total_records - Math.round(day.attendance_rate * day.total_records / 100) : 0,
    late: day.late || 0,
  }));

  return (
    <div className="admin-charts">
      <h3 className="mb-3">Attendance Analytics</h3>

      <div className="row">
        {/* Weekly Attendance Trend */}
        <div className="col-lg-8 mb-4">
          <div className="card shadow">
            <div className="card-header"><h5 className="mb-0">Weekly Attendance Trend</h5></div>
            <div className="card-body">
              <ResponsiveContainer width="100%" height={300}>
                <LineChart data={weeklyData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="day" />
                  <YAxis />
                  <Tooltip />
                  <Legend />
                  <Line type="monotone" dataKey="present" stroke="#28a745" strokeWidth={2} />
                  <Line type="monotone" dataKey="absent" stroke="#dc3545" strokeWidth={2} />
                  <Line type="monotone" dataKey="late" stroke="#ffc107" strokeWidth={2} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        {/* Faculty Distribution */}
        <div className="col-lg-4 mb-4">
          <div className="card shadow">
            <div className="card-header"><h5 className="mb-0">Students by Faculty</h5></div>
            <div className="card-body">
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie
                    data={facultyData}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                    outerRadius={80}
                    fill="#8884d8"
                    dataKey="value"
                  >
                    {facultyData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      </div>

      {/* Monthly Comparison */}
      <div className="row">
        <div className="col-12">
          <div className="card shadow">
            <div className="card-header"><h5 className="mb-0">Monthly Attendance Comparison</h5></div>
            <div className="card-body">
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={weeklyData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="day" />
                  <YAxis />
                  <Tooltip />
                  <Legend />
                  <Bar dataKey="present" fill="#28a745" />
                  <Bar dataKey="absent" fill="#dc3545" />
                  <Bar dataKey="late" fill="#ffc107" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
