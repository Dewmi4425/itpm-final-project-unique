const fs = require('fs');
const path = require('path');
const PDFDocument = require('pdfkit');

/**
 * Export timetable to CSV format
 * @param {Object} timetable - Timetable object
 * @returns {String} CSV content
 */
function exportTimetableToCSV(timetable) {
  // Define CSV headers
  const headers = [
    'Day',
    'Start Time',
    'End Time',
    'Course Code',
    'Course Name',
    'Session Type',
    'Staff',
    'Location'
  ];

  // Create CSV content
  let csvContent = headers.join(',') + '\n';

  // Sort slots by day and start time
  const sortedSlots = [...timetable.slots].sort((a, b) => {
    const days = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday'];
    const dayA = days.indexOf(a.day);
    const dayB = days.indexOf(b.day);

    if (dayA !== dayB) {
      return dayA - dayB;
    }

    return a.startTime.localeCompare(b.startTime);
  });

  // Add slots to CSV
  for (const slot of sortedSlots) {
    const row = [
      capitalizeFirstLetter(slot.day),
      slot.startTime,
      slot.endTime,
      slot.courseCode,
      `"${slot.courseName}"`, // Wrap in quotes to handle commas in course names
      capitalizeFirstLetter(slot.sessionType),
      `"${slot.staffName}"`, // Wrap in quotes to handle commas in staff names
      `"${slot.locationName}"` // Wrap in quotes to handle commas in location names
    ];

    csvContent += row.join(',') + '\n';
  }

  return csvContent;
}

/**
 * Export timetable to HTML format
 * @param {Object} timetable - Timetable object
 * @returns {String} HTML content
 */
function exportTimetableToHTML(timetable) {
  // Define days and time slots
  const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'];
  const timeSlots = [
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
  const grid = {};
  timeSlots.forEach(slot => {
    grid[slot.id] = {};
    days.forEach(day => {
      grid[slot.id][day.toLowerCase()] = null;
    });
  });

  // Add lunch breaks for days that have sessions
  const activeDays = [...new Set(timetable.slots.map(slot => slot.day.toLowerCase()))];
  activeDays.forEach(day => {
    grid['12:00-13:00'][day] = {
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
      return; // Skip lunch slots as we've already added them
    }

    const day = slot.day.toLowerCase();
    const startTime = slot.startTime;
    const endTime = slot.endTime;

    // Determine duration based on session type or use the duration field if available
    const duration = slot.duration || (slot.sessionType === 'lecture' ? 3 : 2);

    // Find matching time slot for the start time
    const startTimeSlotIndex = timeSlots.findIndex(ts => ts.start === startTime);

    if (startTimeSlotIndex !== -1) {
      // Get the time slot definition for the start time
      const startTimeSlotDef = timeSlots[startTimeSlotIndex];

      // Add the slot to the grid at the start time
      grid[startTimeSlotDef.id][day] = {
        ...slot,
        isStart: true, // Mark as the start of a multi-hour session
        duration: duration
      };

      // For multi-hour sessions, mark subsequent time slots as occupied
      for (let i = 1; i < duration && startTimeSlotIndex + i < timeSlots.length; i++) {
        // Skip lunch hour (12:00-13:00)
        if (timeSlots[startTimeSlotIndex + i].id === '12:00-13:00') {
          continue;
        }

        const nextTimeSlotDef = timeSlots[startTimeSlotIndex + i];

        // Mark this slot as a continuation of the previous one
        grid[nextTimeSlotDef.id][day] = {
          ...slot,
          isStart: false, // Not the start of the session
          isContinuation: true, // This is a continuation of a previous slot
          originalStartTime: startTime,
          originalTimeSlot: startTimeSlotDef.id
        };
      }
    }
  });

  // Get active days from the timetable data
  const displayDays = activeDays.length > 0 ?
    activeDays.map(day => day.charAt(0).toUpperCase() + day.slice(1))
      .sort((a, b) => days.indexOf(a) - days.indexOf(b)) :
    days;

  // Create HTML content
  let htmlContent = `
    <!DOCTYPE html>
    <html lang="en">
    <head>
      <meta charset="UTF-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>Timetable for ${timetable.studentGroup}</title>
      <style>
        body {
          font-family: Arial, sans-serif;
          margin: 20px;
          line-height: 1.6;
        }
        h1 {
          color: #1E40AF;
          text-align: center;
        }
        p {
          margin-bottom: 20px;
        }
        .timetable-info {
          display: flex;
          justify-content: space-between;
          margin-bottom: 20px;
          max-width: 600px;
        }
        .timetable-info p {
          margin: 0;
          font-weight: 500;
        }
        .grid-timetable {
          width: 100%;
          border-collapse: collapse;
          border: 2px solid #1E40AF;
        }
        .grid-timetable th,
        .grid-timetable td {
          border: 1px solid #1E40AF;
          padding: 8px;
          text-align: center;
          vertical-align: middle;
        }
        .grid-timetable th {
          background-color: #1E40AF;
          color: white;
          font-weight: 600;
          text-transform: uppercase;
          font-size: 0.875rem;
        }
        .corner-header {
          background-color: #2563EB !important;
        }
        .day-header {
          background-color: #1E40AF;
          color: white;
          font-weight: 600;
          width: 150px;
          text-align: center;
        }
        .time-header {
          background-color: #1E40AF;
          color: white;
          font-weight: 600;
          width: 120px;
          text-align: center;
          white-space: nowrap;
        }
        .lunch-time {
          background-color: #FEF3C7 !important;
          color: #92400E !important;
        }
        .lunch-row {
          background-color: #FEF3C7;
        }
        .grid-timetable td {
          height: 120px;
          width: 150px;
          background-color: #f8fafc;
        }
        .lunch-cell-container {
          background-color: #FEF3C7;
        }
        .course-cell {
          padding: 8px;
          border-radius: 4px;
          height: 100%;
          display: flex;
          flex-direction: column;
          justify-content: space-between;
        }
        .lecture-cell {
          background-color: #DBEAFE;
          border: 1px solid #93C5FD;
        }
        .lab-cell {
          background-color: #D1FAE5;
          border: 1px solid #6EE7B7;
        }
        .lunch-cell {
          display: flex;
          justify-content: center;
          align-items: center;
          height: 100%;
          font-weight: bold;
          color: #92400E;
        }
        .course-code {
          font-weight: bold;
          color: #1E3A8A;
          margin-bottom: 5px;
          font-size: 0.9rem;
          text-align: center;
          border-bottom: 1px solid rgba(0, 0, 0, 0.1);
          padding-bottom: 4px;
        }
        .course-name {
          font-size: 0.8rem;
          margin-bottom: 8px;
          color: #1F2937;
          text-align: center;
          font-weight: 500;
        }
        .course-details {
          font-size: 0.75rem;
          display: flex;
          flex-direction: column;
          gap: 6px;
          color: #4B5563;
        }
        .session-type-label {
          background-color: rgba(0, 0, 0, 0.05);
          padding: 2px 6px;
          border-radius: 4px;
          text-align: center;
          font-weight: 600;
          margin-bottom: 4px;
        }
        .detail-label {
          font-weight: 600;
          color: #4B5563;
        }
        .staff-info, .location-info, .time-info {
          font-size: 0.7rem;
          line-height: 1.3;
        }
        .continuation-cell {
          padding: 8px;
          border-radius: 4px;
          height: 100%;
          display: flex;
          justify-content: center;
          align-items: center;
          font-size: 0.8rem;
          font-style: italic;
          color: #4B5563;
          border-top: none;
        }
        .lecture-continuation {
          background-color: rgba(219, 234, 254, 0.5);
          border-left: 1px solid #93C5FD;
          border-right: 1px solid #93C5FD;
        }
        .lab-continuation {
          background-color: rgba(209, 250, 229, 0.5);
          border-left: 1px solid #6EE7B7;
          border-right: 1px solid #6EE7B7;
        }
      </style>
    </head>
    <body>
      <h1>Timetable for ${timetable.studentGroup}</h1>
      <div class="timetable-info">
        <p><strong>Specialization:</strong> ${timetable.specialization}</p>
        <p><strong>Academic Year:</strong> ${timetable.academicYear}</p>
        <p><strong>Semester:</strong> ${timetable.semester}</p>
      </div>
      <div class="grid-timetable-wrapper">
        <table class="grid-timetable">
          <thead>
            <tr>
              <th class="corner-header">Time / Day</th>
              ${displayDays.map(day => `<th class="day-header">${day}</th>`).join('')}
            </tr>
          </thead>
          <tbody>
  `;

  // Add time slots and course cells
  timeSlots.forEach((timeSlot) => {
    const isLunchRow = timeSlot.id === '12:00-13:00';

    htmlContent += `
            <tr class="${isLunchRow ? 'lunch-row' : ''}">
              <th class="time-header ${isLunchRow ? 'lunch-time' : ''}">
                ${timeSlot.id}
              </th>
    `;

    displayDays.forEach(day => {
      const dayLower = day.toLowerCase();
      const course = grid[timeSlot.id][dayLower];

      htmlContent += `
              <td class="${isLunchRow ? 'lunch-cell-container' : ''}">
      `;

      if (course) {
        if (course.sessionType === 'lunch') {
          htmlContent += `
                <div class="lunch-cell">
                  <span>Lunch Break</span>
                </div>
          `;
        } else if (course.isContinuation) {
          htmlContent += `
                <div class="continuation-cell ${course.sessionType === 'lecture' ? 'lecture-continuation' : 'lab-continuation'}">
                  <span>${course.courseCode} (cont.)</span>
                </div>
          `;
        } else {
          const cellClass = course.sessionType === 'lecture' ? 'lecture-cell' : 'lab-cell';
          const sessionTypeLabel = course.sessionType.charAt(0).toUpperCase() + course.sessionType.slice(1);
          const durationText = course.duration ? `(${course.duration} hours)` : '';

          htmlContent += `
                <div class="course-cell ${cellClass}">
                  <div class="course-code">${course.courseCode}</div>
                  <div class="course-name">${course.courseName}</div>
                  <div class="course-details">
                    <div class="session-type-label">
                      ${sessionTypeLabel} ${durationText}
                    </div>
                    <div class="staff-info">
                      <span class="detail-label">Staff:</span> ${course.staffName}
                    </div>
                    <div class="location-info">
                      <span class="detail-label">Location:</span> ${course.locationName}
                    </div>
                    <div class="time-info">
                      <span class="detail-label">Time:</span> ${course.startTime} - ${course.endTime}
                    </div>
                  </div>
                </div>
          `;
        }
      }

      htmlContent += `
              </td>
      `;
    });

    htmlContent += `
            </tr>
    `;
  });

  // Close HTML content
  htmlContent += `
          </tbody>
        </table>
      </div>
      <div style="text-align: center; margin-top: 20px; font-size: 12px; color: #666;">
        Generated on: ${new Date().toLocaleString()}
      </div>
    </body>
    </html>
  `;

  return htmlContent;
}

/**
 * Capitalize the first letter of a string
 * @param {String} string - String to capitalize
 * @returns {String} Capitalized string
 */
function capitalizeFirstLetter(string) {
  return string.charAt(0).toUpperCase() + string.slice(1);
}

/**
 * Export timetable to PDF format
 * @param {Object} timetable - Timetable object
 * @returns {Buffer} PDF content as buffer
 */
function exportTimetableToPDF(timetable) {
  return new Promise((resolve, reject) => {
    try {
      // Create a new PDF document
      const doc = new PDFDocument({
        margin: 50,
        size: 'A4',
        layout: 'landscape'
      });

      // Buffer to store PDF data
      const buffers = [];
      doc.on('data', buffers.push.bind(buffers));
      doc.on('end', () => {
        const pdfData = Buffer.concat(buffers);
        resolve(pdfData);
      });

      // Add title
      doc.font('Helvetica-Bold')
         .fontSize(18)
         .text(`Timetable for ${timetable.studentGroup}`, { align: 'center' });

      // Add metadata
      doc.font('Helvetica')
         .fontSize(12)
         .moveDown()
         .text(`Specialization: ${timetable.specialization}`, { continued: true })
         .text(`   Academic Year: ${timetable.academicYear}`, { continued: true })
         .text(`   Semester: ${timetable.semester}`);

      doc.moveDown();

      // Sort slots by day and start time
      const sortedSlots = [...timetable.slots].sort((a, b) => {
        const days = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday'];
        const dayA = days.indexOf(a.day);
        const dayB = days.indexOf(b.day);

        if (dayA !== dayB) {
          return dayA - dayB;
        }

        return a.startTime.localeCompare(b.startTime);
      });

      // Group slots by day
      const slotsByDay = {};
      for (const slot of sortedSlots) {
        if (!slotsByDay[slot.day]) {
          slotsByDay[slot.day] = [];
        }
        slotsByDay[slot.day].push(slot);
      }

      // Define table properties
      const tableTop = 150;
      const dayHeaderHeight = 30;
      const rowHeight = 40;
      const colWidth = 120;
      const textOptions = { width: colWidth - 10, align: 'center' };

      // Define colors
      const headerBgColor = [30, 64, 175]; // Deep blue
      const lectureColor = [219, 234, 254]; // Light blue
      const labColor = [220, 252, 231]; // Light green
      const lunchColor = [254, 243, 199]; // Light yellow

      // Process each day
      const days = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday'];
      for (const day of days) {
        if (!slotsByDay[day]) continue;

        // Add day header
        doc.font('Helvetica-Bold')
           .fontSize(14)
           .moveDown()
           .text(capitalizeFirstLetter(day), { underline: true });

        // Draw table headers
        doc.font('Helvetica-Bold')
           .fontSize(10)
           .fillColor('white');

        let yPos = doc.y + 10;

        // Draw header background
        doc.fillColor(headerBgColor)
           .rect(50, yPos, colWidth * 5, dayHeaderHeight)
           .fill();

        // Draw header text
        doc.fillColor('white')
           .text('Time', 50, yPos + 10, textOptions)
           .text('Course', 50 + colWidth, yPos + 10, textOptions)
           .text('Session Type', 50 + colWidth * 2, yPos + 10, textOptions)
           .text('Staff', 50 + colWidth * 3, yPos + 10, textOptions)
           .text('Location', 50 + colWidth * 4, yPos + 10, textOptions);

        yPos += dayHeaderHeight;

        // Draw rows
        doc.font('Helvetica')
           .fontSize(9)
           .fillColor('black');

        for (const slot of slotsByDay[day]) {
          // Set background color based on session type
          let bgColor;
          if (slot.sessionType === 'lecture') {
            bgColor = lectureColor;
          } else if (slot.sessionType === 'lab') {
            bgColor = labColor;
          } else if (slot.sessionType === 'lunch') {
            bgColor = lunchColor;
          }

          // Draw row background
          doc.fillColor(bgColor)
             .rect(50, yPos, colWidth * 5, rowHeight)
             .fill();

          // Draw cell borders
          doc.strokeColor('#cccccc')
             .lineWidth(0.5)
             .rect(50, yPos, colWidth, rowHeight).stroke()
             .rect(50 + colWidth, yPos, colWidth, rowHeight).stroke()
             .rect(50 + colWidth * 2, yPos, colWidth, rowHeight).stroke()
             .rect(50 + colWidth * 3, yPos, colWidth, rowHeight).stroke()
             .rect(50 + colWidth * 4, yPos, colWidth, rowHeight).stroke();

          // Draw cell content
          doc.fillColor('black')
             .text(`${slot.startTime} - ${slot.endTime}`, 50, yPos + 15, textOptions)
             .text(`${slot.courseCode}\n${slot.courseName}`, 50 + colWidth, yPos + 10, textOptions)
             .text(capitalizeFirstLetter(slot.sessionType), 50 + colWidth * 2, yPos + 15, textOptions)
             .text(slot.staffName, 50 + colWidth * 3, yPos + 15, textOptions)
             .text(slot.locationName, 50 + colWidth * 4, yPos + 15, textOptions);

          yPos += rowHeight;

          // Add a new page if we're running out of space
          if (yPos > doc.page.height - 100) {
            doc.addPage();
            yPos = 50;
          }
        }

        // Add some space after each day's table
        doc.moveDown(2);
      }

      // Add footer with generation date
      const generationDate = new Date().toLocaleString();
      doc.fontSize(8)
         .text(`Generated on: ${generationDate}`, 50, doc.page.height - 50, { align: 'center' });

      // Finalize the PDF
      doc.end();
    } catch (error) {
      reject(error);
    }
  });
}

module.exports = {
  exportTimetableToCSV,
  exportTimetableToHTML,
  exportTimetableToPDF
};
