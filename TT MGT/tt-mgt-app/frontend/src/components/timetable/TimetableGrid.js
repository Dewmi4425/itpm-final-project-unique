import React, { useState, useEffect } from 'react';
import './Timetable.css';

const TimetableGrid = ({ timetable }) => {
  const [gridData, setGridData] = useState(null);

  // Days for column headers
  const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'];

  // Time slots for row headers with their start and end times
  const timeSlotDefinitions = [
    { id: '09:00-10:00', start: '09:00', end: '10:00' },
    { id: '10:00-11:00', start: '10:00', end: '11:00' },
    { id: '11:00-12:00', start: '11:00', end: '12:00' },
    { id: '12:00-13:00', start: '12:00', end: '13:00' }, // Lunch break
    { id: '13:00-14:00', start: '13:00', end: '14:00' },
    { id: '14:00-15:00', start: '14:00', end: '15:00' },
    { id: '15:00-16:00', start: '15:00', end: '16:00' },
    { id: '16:00-17:00', start: '16:00', end: '17:00' }
  ];

  // Process timetable data to create grid format
  useEffect(() => {
    if (!timetable || !timetable.slots || timetable.slots.length === 0) {
      console.error("TimetableGrid: No timetable data available", timetable);
      return;
    }

    console.log("TimetableGrid: Processing timetable data:", timetable);
    console.log("TimetableGrid: Component ID:", Math.random().toString(36).substring(7));
    console.log("TimetableGrid: Slots:", timetable.slots);
    console.log("TimetableGrid: First slot:", timetable.slots[0]);

    // Initialize grid data
    const grid = {};
    timeSlotDefinitions.forEach(slot => {
      grid[slot.id] = {};
      days.forEach(day => {
        grid[slot.id][day.toLowerCase()] = null;
      });
    });

    // Add lunch breaks for all days in the grid
    days.forEach(day => {
      grid['12:00-13:00'][day.toLowerCase()] = {
        courseCode: 'LUNCH',
        courseName: 'Lunch Break',
        sessionType: 'lunch',
        staffName: 'N/A',
        locationName: 'Cafeteria'
      };
    });

    // Fill grid with sessions
    timetable.slots.forEach(slot => {
      if (slot.sessionType === 'lunch') {
        console.log("TimetableGrid: Skipping lunch slot:", slot);
        return; // Skip lunch slots as we've already added them
      }

      const day = slot.day.toLowerCase();
      const startTime = slot.startTime;

      // Determine duration based on session type
      const duration = slot.duration || (slot.sessionType === 'lecture' ? 3 : 2);

      // Check if this session spans across lunch
      const spansLunch = startTime === '11:00' && duration > 1;

      console.log(`TimetableGrid: Processing slot - Day: ${day}, Time: ${startTime}, Duration: ${duration}`, slot);

      // Find matching time slot
      const startTimeSlotIndex = timeSlotDefinitions.findIndex(ts => ts.start === startTime);

      if (startTimeSlotIndex !== -1) {
        const timeSlotDef = timeSlotDefinitions[startTimeSlotIndex];

        console.log(`TimetableGrid: Adding slot to grid at ${timeSlotDef.id} on ${day}`, slot);

        // Add the slot to the grid at the start time
        grid[timeSlotDef.id][day] = {
          ...slot,
          isStart: true,
          duration: duration
        };

        // For multi-hour sessions, handle continuation slots
        if (duration > 1) {
          let hoursRemaining = duration - 1; // -1 because we've already added the first hour

          // Add continuation slots
          for (let i = 1; i < timeSlotDefinitions.length; i++) {
            // If we've added all hours, break
            if (hoursRemaining <= 0) break;

            // Get the next time slot
            const nextSlotIndex = startTimeSlotIndex + i;
            if (nextSlotIndex >= timeSlotDefinitions.length) break;

            const nextTimeSlotDef = timeSlotDefinitions[nextSlotIndex];

            // Skip lunch hour (12:00-13:00) but don't count it against remaining hours
            if (nextTimeSlotDef.id === '12:00-13:00') {
              console.log(`TimetableGrid: Skipping lunch slot for ${slot.courseCode}`);
              continue;
            }

            console.log(`TimetableGrid: Adding continuation slot at ${nextTimeSlotDef.id} on ${day}`);

            // Check if this is a continuation after lunch
            const continuesAfterLunch = spansLunch && nextTimeSlotDef.id.startsWith('13:');

            // Add continuation slot
            grid[nextTimeSlotDef.id][day] = {
              ...slot,
              isStart: false,
              isContinuation: true,
              originalStartTime: startTime,
              continuesAfterLunch: continuesAfterLunch
            };

            hoursRemaining--;
          }
        }
      } else {
        console.warn(`TimetableGrid: No matching time slot found for ${startTime} on ${day}`);
      }
    });

    console.log("TimetableGrid: Processed grid data:", grid);
    setGridData(grid);
  }, [timetable, days, timeSlotDefinitions]);

  // Render a cell with course information
  const renderCourseCell = (course) => {
    if (!course) return null;

    // Special styling for lunch break
    if (course.sessionType === 'lunch') {
      return (
        <div className="lunch-cell">
          <span>Lunch Break</span>
        </div>
      );
    }

    // If this is a continuation of a previous slot, show a placeholder
    if (course.isContinuation) {
      // Special indicator for sessions continuing after lunch
      const continuationLabel = course.continuesAfterLunch
        ? `${course.courseCode} (cont. after lunch)`
        : `${course.courseCode} (cont.)`;

      return (
        <div className={`continuation-cell ${course.sessionType === 'lecture' ? 'lecture-continuation' : 'lab-continuation'} ${course.continuesAfterLunch ? 'after-lunch-continuation' : ''}`}>
          <span>{continuationLabel}</span>
        </div>
      );
    }

    // Regular course styling
    const cellClass = course.sessionType === 'lecture' ? 'lecture-cell' : 'lab-cell';
    const sessionTypeLabel = course.sessionType.charAt(0).toUpperCase() + course.sessionType.slice(1);

    return (
      <div className={`course-cell ${cellClass}`}>
        <div className="course-code">{course.courseCode}</div>
        <div className="course-name">{course.courseName}</div>
        <div className="course-details">
          <div className="session-type-label">{sessionTypeLabel}</div>
          <div className="staff-info">
            <span className="detail-label">Staff:</span> {course.staffName}
          </div>
          <div className="location-info">
            <span className="detail-label">Location:</span> {course.locationName}
          </div>
        </div>
      </div>
    );
  };

  if (!gridData) {
    return <div>Loading timetable...</div>;
  }

  // Get active days from the timetable data
  const activeDays = timetable.slots ?
    [...new Set(timetable.slots.map(slot => slot.day.toLowerCase()))]
      .map(day => day.charAt(0).toUpperCase() + day.slice(1))
      .sort((a, b) => days.indexOf(a) - days.indexOf(b)) :
    [];

  // Use all days if no active days found
  const displayDays = activeDays.length > 0 ? activeDays : days;

  return (
    <div className="grid-timetable-container">
      <div className="timetable-info">
        <p><strong>Specialization:</strong> {timetable.specialization}</p>
        <p><strong>Academic Year:</strong> {timetable.academicYear}</p>
        <p><strong>Semester:</strong> {timetable.semester}</p>
      </div>

      <div className="grid-timetable-wrapper">
        <table className="grid-timetable">
          <thead>
            <tr>
              <th className="corner-header">Time / Day</th>
              {displayDays.map((day, index) => (
                <th key={index} className="day-header">
                  {day}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {timeSlotDefinitions.map((timeSlot, timeIndex) => (
              <tr key={timeIndex} className={timeSlot.id === '12:00-13:00' ? 'lunch-row' : ''}>
                <th className={`time-header ${timeSlot.id === '12:00-13:00' ? 'lunch-time' : ''}`}>
                  {timeSlot.id}
                </th>
                {displayDays.map((day, dayIndex) => (
                  <td
                    key={dayIndex}
                    className={timeSlot.id === '12:00-13:00' ? 'lunch-cell-container' : ''}
                  >
                    {renderCourseCell(gridData[timeSlot.id][day.toLowerCase()])}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default TimetableGrid;
