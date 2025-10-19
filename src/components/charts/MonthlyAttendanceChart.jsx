import React from 'react';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip
} from 'recharts';

const data = [
  { month: 'Jan', attendance: 75 },
  { month: 'Feb', attendance: 82 },
  { month: 'Mar', attendance: 68 },
  { month: 'Apr', attendance: 90 },
  { month: 'May', attendance: 85 },
  { month: 'Jun', attendance: 78 },
  { month: 'Jul', attendance: 88 },
  { month: 'Aug', attendance: 92 },
  { month: 'Sep', attendance: 80 },
  { month: 'Oct', attendance: 87 },
  { month: 'Nov', attendance: 83 },
  { month: 'Dec', attendance: 95 },
];

const MonthlyAttendanceChart = () => {
  return (
    <div style={{ width: '420px', height: '210px' }}>
      <AreaChart
        width={420}
        height={210}
        data={data}
        margin={{
          top: 20,
          right: 20,
          left: 0,
          bottom: 0,
        }}
      >
        <CartesianGrid strokeDasharray="3 3" />
        <XAxis dataKey="month" />
        <YAxis domain={[0, 100]} tickFormatter={(tick) => `${tick}%`} />
        <Tooltip formatter={(value) => `${value}%`} />
        <Area
          type="monotone"
          dataKey="attendance"
          stroke="#4F46E5"
          fill="#A5B4FC"
        />
      </AreaChart>
    </div>
  );
};

export default MonthlyAttendanceChart;
