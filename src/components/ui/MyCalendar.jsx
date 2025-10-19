import React, { useState } from 'react';
import Calendar from 'react-calendar';
import 'react-calendar/dist/Calendar.css';
import './MyCalendar.css';

const MyCalendar = () => {
  const [date, setDate] = useState(new Date());

  return (
    <div className="calendar-container">
        <p className="selected-date">{date.toDateString()}</p>
      <Calendar
        onChange={setDate}
        value={date}
        showNavigation={false} // hide arrows only
      />
      
    </div>
  );
};

export default MyCalendar;
