import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';
import { format } from 'date-fns';

/**
 * Generate a PDF report for a single student
 * @param {Object} student - Student data object
 * @returns {jsPDF} PDF document
 */
export const generateStudentReport = (student) => {
  const doc = new jsPDF();

  // Add project logo
  const logoUrl = 'https://i.postimg.cc/3RVtyr13/logo.png';
  const img = new Image();
  img.src = logoUrl;

  // We need to ensure the image is loaded before adding it to the PDF
  return new Promise((resolve) => {
    img.onload = () => {
      // Add logo
      doc.addImage(img, 'PNG', 15, 10, 30, 30);

      // Add project name and tagline
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(22);
      doc.setTextColor(30, 64, 175); // Deep blue (#1E40AF)
      doc.text('SchedulEase', 50, 25);

      doc.setFont('helvetica', 'italic');
      doc.setFontSize(12);
      doc.setTextColor(59, 130, 246); // Bright blue (#3B82F6)
      doc.text('Smart Scheduling', 50, 32);

      // Add report title
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(18);
      doc.setTextColor(0, 0, 0);
      doc.text('Student Report', 15, 55);

      // Add generation date
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(10);
      doc.setTextColor(100, 100, 100);
      doc.text(`Generated on: ${format(new Date(), 'PPpp')}`, 15, 62);

      // Add student information
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(14);
      doc.setTextColor(0, 0, 0);
      doc.text('Student Information', 15, 75);

      // Add student details
      const studentDetails = [
        ['Student ID', student.studentId || 'N/A'],
        ['Name', student.name],
        ['Email', student.email],
        ['Academic Year', student.academicYear.toString()],
        ['Semester', student.semester.toString()],
        ['Specialization', student.specialization],
        ['Group Code', student.groupCode || 'Not Assigned']
      ];

      autoTable(doc, {
        startY: 80,
        head: [['Field', 'Value']],
        body: studentDetails,
        theme: 'grid',
        headStyles: {
          fillColor: [30, 64, 175], // Deep blue (#1E40AF)
          textColor: [255, 255, 255],
          fontStyle: 'bold'
        },
        alternateRowStyles: {
          fillColor: [237, 242, 255] // Very light blue
        },
        margin: { left: 15, right: 15 }
      });

      // Add footer
      const pageCount = doc.internal.getNumberOfPages();
      for (let i = 1; i <= pageCount; i++) {
        doc.setPage(i);
        doc.setFont('helvetica', 'italic');
        doc.setFontSize(8);
        doc.setTextColor(150, 150, 150);
        doc.text('SchedulEase - Student Management System', 15, doc.internal.pageSize.height - 10);
        doc.text(`Page ${i} of ${pageCount}`, doc.internal.pageSize.width - 30, doc.internal.pageSize.height - 10);
      }

      resolve(doc);
    };

    // Handle image loading error
    img.onerror = () => {
      // Create PDF without logo
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(22);
      doc.setTextColor(30, 64, 175); // Deep blue (#1E40AF)
      doc.text('SchedulEase', 15, 25);

      doc.setFont('helvetica', 'italic');
      doc.setFontSize(12);
      doc.setTextColor(59, 130, 246); // Bright blue (#3B82F6)
      doc.text('Smart Scheduling', 15, 32);

      // Continue with the rest of the report
      // Add report title
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(18);
      doc.setTextColor(0, 0, 0);
      doc.text('Student Report', 15, 55);

      // Add generation date
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(10);
      doc.setTextColor(100, 100, 100);
      doc.text(`Generated on: ${format(new Date(), 'PPpp')}`, 15, 62);

      // Add student information
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(14);
      doc.setTextColor(0, 0, 0);
      doc.text('Student Information', 15, 75);

      // Add student details
      const studentDetails = [
        ['Student ID', student.studentId || 'N/A'],
        ['Name', student.name],
        ['Email', student.email],
        ['Academic Year', student.academicYear.toString()],
        ['Semester', student.semester.toString()],
        ['Specialization', student.specialization],
        ['Group Code', student.groupCode || 'Not Assigned']
      ];

      autoTable(doc, {
        startY: 80,
        head: [['Field', 'Value']],
        body: studentDetails,
        theme: 'grid',
        headStyles: {
          fillColor: [30, 64, 175], // Deep blue (#1E40AF)
          textColor: [255, 255, 255],
          fontStyle: 'bold'
        },
        alternateRowStyles: {
          fillColor: [237, 242, 255] // Very light blue
        },
        margin: { left: 15, right: 15 }
      });

      // Add footer
      const pageCount = doc.internal.getNumberOfPages();
      for (let i = 1; i <= pageCount; i++) {
        doc.setPage(i);
        doc.setFont('helvetica', 'italic');
        doc.setFontSize(8);
        doc.setTextColor(150, 150, 150);
        doc.text('SchedulEase - Student Management System', 15, doc.internal.pageSize.height - 10);
        doc.text(`Page ${i} of ${pageCount}`, doc.internal.pageSize.width - 30, doc.internal.pageSize.height - 10);
      }

      resolve(doc);
    };
  });
};

/**
 * Generate a PDF report for all students
 * @param {Array} students - Array of student data objects
 * @returns {jsPDF} PDF document
 */
export const generateAllStudentsReport = (students) => {
  const doc = new jsPDF();

  // Add project logo
  const logoUrl = 'https://i.postimg.cc/3RVtyr13/logo.png';
  const img = new Image();
  img.src = logoUrl;

  // We need to ensure the image is loaded before adding it to the PDF
  return new Promise((resolve) => {
    img.onload = () => {
      // Add logo
      doc.addImage(img, 'PNG', 15, 10, 30, 30);

      // Add project name and tagline
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(22);
      doc.setTextColor(30, 64, 175); // Deep blue (#1E40AF)
      doc.text('SchedulEase', 50, 25);

      doc.setFont('helvetica', 'italic');
      doc.setFontSize(12);
      doc.setTextColor(59, 130, 246); // Bright blue (#3B82F6)
      doc.text('Smart Scheduling', 50, 32);

      // Add report title
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(18);
      doc.setTextColor(0, 0, 0);
      doc.text('Students Report', 15, 55);

      // Add generation date
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(10);
      doc.setTextColor(100, 100, 100);
      doc.text(`Generated on: ${format(new Date(), 'PPpp')}`, 15, 62);
      doc.text(`Total Students: ${students.length}`, 15, 68);

      // Prepare data for table
      const tableData = students.map(student => [
        student.studentId || 'N/A',
        student.name,
        student.email,
        student.academicYear,
        student.semester,
        student.specialization,
        student.groupCode || 'Not Assigned'
      ]);

      // Add students table
      autoTable(doc, {
        startY: 75,
        head: [['Student ID', 'Name', 'Email', 'Year', 'Sem', 'Spec', 'Group']],
        body: tableData,
        theme: 'grid',
        headStyles: {
          fillColor: [30, 64, 175], // Deep blue (#1E40AF)
          textColor: [255, 255, 255],
          fontStyle: 'bold'
        },
        alternateRowStyles: {
          fillColor: [237, 242, 255] // Very light blue
        },
        margin: { left: 15, right: 15 },
        styles: {
          fontSize: 8,
          cellPadding: 2
        },
        columnStyles: {
          0: { cellWidth: 25 }, // Student ID
          1: { cellWidth: 35 }, // Name
          2: { cellWidth: 50 }, // Email
          3: { cellWidth: 15 }, // Year
          4: { cellWidth: 15 }, // Semester
          5: { cellWidth: 15 }, // Specialization
          6: { cellWidth: 25 }  // Group
        }
      });

      // Add footer
      const pageCount = doc.internal.getNumberOfPages();
      for (let i = 1; i <= pageCount; i++) {
        doc.setPage(i);
        doc.setFont('helvetica', 'italic');
        doc.setFontSize(8);
        doc.setTextColor(150, 150, 150);
        doc.text('SchedulEase - Student Management System', 15, doc.internal.pageSize.height - 10);
        doc.text(`Page ${i} of ${pageCount}`, doc.internal.pageSize.width - 30, doc.internal.pageSize.height - 10);
      }

      resolve(doc);
    };

    // Handle image loading error
    img.onerror = () => {
      // Create PDF without logo
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(22);
      doc.setTextColor(30, 64, 175); // Deep blue (#1E40AF)
      doc.text('SchedulEase', 15, 25);

      doc.setFont('helvetica', 'italic');
      doc.setFontSize(12);
      doc.setTextColor(59, 130, 246); // Bright blue (#3B82F6)
      doc.text('Smart Scheduling', 15, 32);

      // Continue with the rest of the report
      // Add report title
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(18);
      doc.setTextColor(0, 0, 0);
      doc.text('Students Report', 15, 55);

      // Add generation date
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(10);
      doc.setTextColor(100, 100, 100);
      doc.text(`Generated on: ${format(new Date(), 'PPpp')}`, 15, 62);
      doc.text(`Total Students: ${students.length}`, 15, 68);

      // Prepare data for table
      const tableData = students.map(student => [
        student.studentId || 'N/A',
        student.name,
        student.email,
        student.academicYear,
        student.semester,
        student.specialization,
        student.groupCode || 'Not Assigned'
      ]);

      // Add students table
      autoTable(doc, {
        startY: 75,
        head: [['Student ID', 'Name', 'Email', 'Year', 'Sem', 'Spec', 'Group']],
        body: tableData,
        theme: 'grid',
        headStyles: {
          fillColor: [30, 64, 175], // Deep blue (#1E40AF)
          textColor: [255, 255, 255],
          fontStyle: 'bold'
        },
        alternateRowStyles: {
          fillColor: [237, 242, 255] // Very light blue
        },
        margin: { left: 15, right: 15 },
        styles: {
          fontSize: 8,
          cellPadding: 2
        },
        columnStyles: {
          0: { cellWidth: 25 }, // Student ID
          1: { cellWidth: 35 }, // Name
          2: { cellWidth: 50 }, // Email
          3: { cellWidth: 15 }, // Year
          4: { cellWidth: 15 }, // Semester
          5: { cellWidth: 15 }, // Specialization
          6: { cellWidth: 25 }  // Group
        }
      });

      // Add footer
      const pageCount = doc.internal.getNumberOfPages();
      for (let i = 1; i <= pageCount; i++) {
        doc.setPage(i);
        doc.setFont('helvetica', 'italic');
        doc.setFontSize(8);
        doc.setTextColor(150, 150, 150);
        doc.text('SchedulEase - Student Management System', 15, doc.internal.pageSize.height - 10);
        doc.text(`Page ${i} of ${pageCount}`, doc.internal.pageSize.width - 30, doc.internal.pageSize.height - 10);
      }

      resolve(doc);
    };
  });
};

/**
 * Generate a PDF report for a single hall
 * @param {Object} hall - Hall data object
 * @returns {jsPDF} PDF document
 */
export const generateHallReport = (hall) => {
  const doc = new jsPDF();

  // Add project logo
  const logoUrl = 'https://i.postimg.cc/3RVtyr13/logo.png';
  const img = new Image();
  img.src = logoUrl;

  // We need to ensure the image is loaded before adding it to the PDF
  return new Promise((resolve) => {
    img.onload = () => {
      // Add logo
      doc.addImage(img, 'PNG', 15, 10, 30, 30);

      // Add project name and tagline
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(22);
      doc.setTextColor(30, 64, 175); // Deep blue (#1E40AF)
      doc.text('SchedulEase', 50, 25);

      doc.setFont('helvetica', 'italic');
      doc.setFontSize(12);
      doc.setTextColor(59, 130, 246); // Bright blue (#3B82F6)
      doc.text('Smart Scheduling', 50, 32);

      // Add report title
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(18);
      doc.setTextColor(0, 0, 0);
      doc.text('Hall Report', 15, 55);

      // Add generation date
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(10);
      doc.setTextColor(100, 100, 100);
      doc.text(`Generated on: ${format(new Date(), 'PPpp')}`, 15, 62);

      // Add hall information
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(14);
      doc.setTextColor(0, 0, 0);
      doc.text('Hall Information', 15, 75);

      // Add hall details
      const hallDetails = [
        ['Hall Name', hall.name],
        ['Type', hall.type === 'lecture' ? 'Lecture Hall' : 'Lab'],
        ['Building', hall.building === 'main' ? 'Main Building' : 'New Building'],
        ['Capacity', hall.capacity.toString()],
        ['Description', hall.description || 'N/A']
      ];

      autoTable(doc, {
        startY: 80,
        head: [['Field', 'Value']],
        body: hallDetails,
        theme: 'grid',
        headStyles: {
          fillColor: [30, 64, 175], // Deep blue (#1E40AF)
          textColor: [255, 255, 255],
          fontStyle: 'bold'
        },
        alternateRowStyles: {
          fillColor: [237, 242, 255] // Very light blue
        },
        margin: { left: 15, right: 15 }
      });

      // Add footer
      const pageCount = doc.internal.getNumberOfPages();
      for (let i = 1; i <= pageCount; i++) {
        doc.setPage(i);
        doc.setFont('helvetica', 'italic');
        doc.setFontSize(8);
        doc.setTextColor(150, 150, 150);
        doc.text('SchedulEase - Hall Management System', 15, doc.internal.pageSize.height - 10);
        doc.text(`Page ${i} of ${pageCount}`, doc.internal.pageSize.width - 30, doc.internal.pageSize.height - 10);
      }

      resolve(doc);
    };

    // Handle image loading error
    img.onerror = () => {
      // Create PDF without logo
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(22);
      doc.setTextColor(30, 64, 175); // Deep blue (#1E40AF)
      doc.text('SchedulEase', 15, 25);

      doc.setFont('helvetica', 'italic');
      doc.setFontSize(12);
      doc.setTextColor(59, 130, 246); // Bright blue (#3B82F6)
      doc.text('Smart Scheduling', 15, 32);

      // Continue with the rest of the report
      // Add report title
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(18);
      doc.setTextColor(0, 0, 0);
      doc.text('Hall Report', 15, 55);

      // Add generation date
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(10);
      doc.setTextColor(100, 100, 100);
      doc.text(`Generated on: ${format(new Date(), 'PPpp')}`, 15, 62);

      // Add hall information
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(14);
      doc.setTextColor(0, 0, 0);
      doc.text('Hall Information', 15, 75);

      // Add hall details
      const hallDetails = [
        ['Hall Name', hall.name],
        ['Type', hall.type === 'lecture' ? 'Lecture Hall' : 'Lab'],
        ['Building', hall.building === 'main' ? 'Main Building' : 'New Building'],
        ['Capacity', hall.capacity.toString()],
        ['Description', hall.description || 'N/A']
      ];

      autoTable(doc, {
        startY: 80,
        head: [['Field', 'Value']],
        body: hallDetails,
        theme: 'grid',
        headStyles: {
          fillColor: [30, 64, 175], // Deep blue (#1E40AF)
          textColor: [255, 255, 255],
          fontStyle: 'bold'
        },
        alternateRowStyles: {
          fillColor: [237, 242, 255] // Very light blue
        },
        margin: { left: 15, right: 15 }
      });

      // Add footer
      const pageCount = doc.internal.getNumberOfPages();
      for (let i = 1; i <= pageCount; i++) {
        doc.setPage(i);
        doc.setFont('helvetica', 'italic');
        doc.setFontSize(8);
        doc.setTextColor(150, 150, 150);
        doc.text('SchedulEase - Hall Management System', 15, doc.internal.pageSize.height - 10);
        doc.text(`Page ${i} of ${pageCount}`, doc.internal.pageSize.width - 30, doc.internal.pageSize.height - 10);
      }

      resolve(doc);
    };
  });
};

/**
 * Generate a PDF report for all halls
 * @param {Array} halls - Array of hall data objects
 * @returns {jsPDF} PDF document
 */
export const generateAllHallsReport = (halls) => {
  const doc = new jsPDF();

  // Add project logo
  const logoUrl = 'https://i.postimg.cc/3RVtyr13/logo.png';
  const img = new Image();
  img.src = logoUrl;

  // We need to ensure the image is loaded before adding it to the PDF
  return new Promise((resolve) => {
    img.onload = () => {
      // Add logo
      doc.addImage(img, 'PNG', 15, 10, 30, 30);

      // Add project name and tagline
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(22);
      doc.setTextColor(30, 64, 175); // Deep blue (#1E40AF)
      doc.text('SchedulEase', 50, 25);

      doc.setFont('helvetica', 'italic');
      doc.setFontSize(12);
      doc.setTextColor(59, 130, 246); // Bright blue (#3B82F6)
      doc.text('Smart Scheduling', 50, 32);

      // Add report title
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(18);
      doc.setTextColor(0, 0, 0);
      doc.text('Halls Report', 15, 55);

      // Add generation date and summary
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(10);
      doc.setTextColor(100, 100, 100);
      doc.text(`Generated on: ${format(new Date(), 'PPpp')}`, 15, 62);

      // Count lecture halls and labs
      const lectureHalls = halls.filter(hall => hall.type === 'lecture').length;
      const labs = halls.filter(hall => hall.type === 'lab').length;

      doc.text(`Total Halls: ${halls.length} (${lectureHalls} Lecture Halls, ${labs} Labs)`, 15, 68);

      // Prepare data for table
      const tableData = halls.map(hall => [
        hall.name,
        hall.type === 'lecture' ? 'Lecture Hall' : 'Lab',
        hall.building === 'main' ? 'Main Building' : 'New Building',
        hall.capacity.toString(),
        hall.description || 'N/A'
      ]);

      // Add halls table
      autoTable(doc, {
        startY: 75,
        head: [['Name', 'Type', 'Building', 'Capacity', 'Description']],
        body: tableData,
        theme: 'grid',
        headStyles: {
          fillColor: [30, 64, 175], // Deep blue (#1E40AF)
          textColor: [255, 255, 255],
          fontStyle: 'bold'
        },
        alternateRowStyles: {
          fillColor: [237, 242, 255] // Very light blue
        },
        margin: { left: 15, right: 15 },
        styles: {
          fontSize: 8,
          cellPadding: 2
        },
        columnStyles: {
          0: { cellWidth: 40 }, // Name
          1: { cellWidth: 30 }, // Type
          2: { cellWidth: 30 }, // Building
          3: { cellWidth: 20 }, // Capacity
          4: { cellWidth: 60 }  // Description
        }
      });

      // Add footer
      const pageCount = doc.internal.getNumberOfPages();
      for (let i = 1; i <= pageCount; i++) {
        doc.setPage(i);
        doc.setFont('helvetica', 'italic');
        doc.setFontSize(8);
        doc.setTextColor(150, 150, 150);
        doc.text('SchedulEase - Hall Management System', 15, doc.internal.pageSize.height - 10);
        doc.text(`Page ${i} of ${pageCount}`, doc.internal.pageSize.width - 30, doc.internal.pageSize.height - 10);
      }

      resolve(doc);
    };

    // Handle image loading error
    img.onerror = () => {
      // Create PDF without logo
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(22);
      doc.setTextColor(30, 64, 175); // Deep blue (#1E40AF)
      doc.text('SchedulEase', 15, 25);

      doc.setFont('helvetica', 'italic');
      doc.setFontSize(12);
      doc.setTextColor(59, 130, 246); // Bright blue (#3B82F6)
      doc.text('Smart Scheduling', 15, 32);

      // Continue with the rest of the report
      // Add report title
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(18);
      doc.setTextColor(0, 0, 0);
      doc.text('Halls Report', 15, 55);

      // Add generation date and summary
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(10);
      doc.setTextColor(100, 100, 100);
      doc.text(`Generated on: ${format(new Date(), 'PPpp')}`, 15, 62);

      // Count lecture halls and labs
      const lectureHalls = halls.filter(hall => hall.type === 'lecture').length;
      const labs = halls.filter(hall => hall.type === 'lab').length;

      doc.text(`Total Halls: ${halls.length} (${lectureHalls} Lecture Halls, ${labs} Labs)`, 15, 68);

      // Prepare data for table
      const tableData = halls.map(hall => [
        hall.name,
        hall.type === 'lecture' ? 'Lecture Hall' : 'Lab',
        hall.building === 'main' ? 'Main Building' : 'New Building',
        hall.capacity.toString(),
        hall.description || 'N/A'
      ]);

      // Add halls table
      autoTable(doc, {
        startY: 75,
        head: [['Name', 'Type', 'Building', 'Capacity', 'Description']],
        body: tableData,
        theme: 'grid',
        headStyles: {
          fillColor: [30, 64, 175], // Deep blue (#1E40AF)
          textColor: [255, 255, 255],
          fontStyle: 'bold'
        },
        alternateRowStyles: {
          fillColor: [237, 242, 255] // Very light blue
        },
        margin: { left: 15, right: 15 },
        styles: {
          fontSize: 8,
          cellPadding: 2
        },
        columnStyles: {
          0: { cellWidth: 40 }, // Name
          1: { cellWidth: 30 }, // Type
          2: { cellWidth: 30 }, // Building
          3: { cellWidth: 20 }, // Capacity
          4: { cellWidth: 60 }  // Description
        }
      });

      // Add footer
      const pageCount = doc.internal.getNumberOfPages();
      for (let i = 1; i <= pageCount; i++) {
        doc.setPage(i);
        doc.setFont('helvetica', 'italic');
        doc.setFontSize(8);
        doc.setTextColor(150, 150, 150);
        doc.text('SchedulEase - Hall Management System', 15, doc.internal.pageSize.height - 10);
        doc.text(`Page ${i} of ${pageCount}`, doc.internal.pageSize.width - 30, doc.internal.pageSize.height - 10);
      }

      resolve(doc);
    };
  });
};

/**
 * Generate a PDF report for a single staff member
 * @param {Object} staff - Staff data object
 * @returns {jsPDF} PDF document
 */
export const generateStaffReport = (staff) => {
  const doc = new jsPDF();

  // Add project logo
  const logoUrl = 'https://i.postimg.cc/3RVtyr13/logo.png';
  const img = new Image();
  img.src = logoUrl;

  // We need to ensure the image is loaded before adding it to the PDF
  return new Promise((resolve) => {
    img.onload = () => {
      // Add logo
      doc.addImage(img, 'PNG', 15, 10, 30, 30);

      // Add project name and tagline
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(22);
      doc.setTextColor(30, 64, 175); // Deep blue (#1E40AF)
      doc.text('SchedulEase', 50, 25);

      doc.setFont('helvetica', 'italic');
      doc.setFontSize(12);
      doc.setTextColor(59, 130, 246); // Bright blue (#3B82F6)
      doc.text('Smart Scheduling', 50, 32);

      // Add report title
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(18);
      doc.setTextColor(0, 0, 0);
      doc.text('Staff Report', 15, 55);

      // Add generation date
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(10);
      doc.setTextColor(100, 100, 100);
      doc.text(`Generated on: ${format(new Date(), 'PPpp')}`, 15, 62);

      // Add staff information
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(14);
      doc.setTextColor(0, 0, 0);
      doc.text('Staff Information', 15, 75);

      // Add staff details
      const staffDetails = [
        ['Staff ID', staff.staffId || 'N/A'],
        ['Name', staff.name],
        ['Email', staff.email],
        ['Type', staff.type === 'lab-instructor' ? 'Lab Instructor' : 'Lecturer'],
        ['Specialization', staff.specialization || 'N/A']
      ];

      autoTable(doc, {
        startY: 80,
        head: [['Field', 'Value']],
        body: staffDetails,
        theme: 'grid',
        headStyles: {
          fillColor: [30, 64, 175], // Deep blue (#1E40AF)
          textColor: [255, 255, 255],
          fontStyle: 'bold'
        },
        alternateRowStyles: {
          fillColor: [237, 242, 255] // Very light blue
        },
        margin: { left: 15, right: 15 }
      });

      // Add availability information if it exists
      if (staff.availability) {
        const startY = doc.lastAutoTable.finalY + 15;

        doc.setFont('helvetica', 'bold');
        doc.setFontSize(14);
        doc.setTextColor(0, 0, 0);
        doc.text('Availability Schedule', 15, startY);

        // Format availability data for the table
        const availabilityData = [];
        const days = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday'];

        days.forEach(day => {
          const daySlots = staff.availability[day] || [];
          const formattedSlots = daySlots.length > 0
            ? daySlots.map(slot => `${slot.startTime} - ${slot.endTime}`).join(', ')
            : 'No availability';

          availabilityData.push([
            day.charAt(0).toUpperCase() + day.slice(1),
            formattedSlots
          ]);
        });

        autoTable(doc, {
          startY: startY + 5,
          head: [['Day', 'Available Time Slots']],
          body: availabilityData,
          theme: 'grid',
          headStyles: {
            fillColor: [30, 64, 175], // Deep blue (#1E40AF)
            textColor: [255, 255, 255],
            fontStyle: 'bold'
          },
          alternateRowStyles: {
            fillColor: [237, 242, 255] // Very light blue
          },
          margin: { left: 15, right: 15 }
        });
      }

      // Add footer
      const pageCount = doc.internal.getNumberOfPages();
      for (let i = 1; i <= pageCount; i++) {
        doc.setPage(i);
        doc.setFont('helvetica', 'italic');
        doc.setFontSize(8);
        doc.setTextColor(150, 150, 150);
        doc.text('SchedulEase - Staff Management System', 15, doc.internal.pageSize.height - 10);
        doc.text(`Page ${i} of ${pageCount}`, doc.internal.pageSize.width - 30, doc.internal.pageSize.height - 10);
      }

      resolve(doc);
    };

    // Handle image loading error
    img.onerror = () => {
      // Create PDF without logo
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(22);
      doc.setTextColor(30, 64, 175); // Deep blue (#1E40AF)
      doc.text('SchedulEase', 15, 25);

      doc.setFont('helvetica', 'italic');
      doc.setFontSize(12);
      doc.setTextColor(59, 130, 246); // Bright blue (#3B82F6)
      doc.text('Smart Scheduling', 15, 32);

      // Continue with the rest of the report
      // Add report title
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(18);
      doc.setTextColor(0, 0, 0);
      doc.text('Staff Report', 15, 55);

      // Add generation date
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(10);
      doc.setTextColor(100, 100, 100);
      doc.text(`Generated on: ${format(new Date(), 'PPpp')}`, 15, 62);

      // Add staff information
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(14);
      doc.setTextColor(0, 0, 0);
      doc.text('Staff Information', 15, 75);

      // Add staff details
      const staffDetails = [
        ['Staff ID', staff.staffId || 'N/A'],
        ['Name', staff.name],
        ['Email', staff.email],
        ['Type', staff.type === 'lab-instructor' ? 'Lab Instructor' : 'Lecturer'],
        ['Specialization', staff.specialization || 'N/A']
      ];

      autoTable(doc, {
        startY: 80,
        head: [['Field', 'Value']],
        body: staffDetails,
        theme: 'grid',
        headStyles: {
          fillColor: [30, 64, 175], // Deep blue (#1E40AF)
          textColor: [255, 255, 255],
          fontStyle: 'bold'
        },
        alternateRowStyles: {
          fillColor: [237, 242, 255] // Very light blue
        },
        margin: { left: 15, right: 15 }
      });

      // Add availability information if it exists
      if (staff.availability) {
        const startY = doc.lastAutoTable.finalY + 15;

        doc.setFont('helvetica', 'bold');
        doc.setFontSize(14);
        doc.setTextColor(0, 0, 0);
        doc.text('Availability Schedule', 15, startY);

        // Format availability data for the table
        const availabilityData = [];
        const days = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday'];

        days.forEach(day => {
          const daySlots = staff.availability[day] || [];
          const formattedSlots = daySlots.length > 0
            ? daySlots.map(slot => `${slot.startTime} - ${slot.endTime}`).join(', ')
            : 'No availability';

          availabilityData.push([
            day.charAt(0).toUpperCase() + day.slice(1),
            formattedSlots
          ]);
        });

        autoTable(doc, {
          startY: startY + 5,
          head: [['Day', 'Available Time Slots']],
          body: availabilityData,
          theme: 'grid',
          headStyles: {
            fillColor: [30, 64, 175], // Deep blue (#1E40AF)
            textColor: [255, 255, 255],
            fontStyle: 'bold'
          },
          alternateRowStyles: {
            fillColor: [237, 242, 255] // Very light blue
          },
          margin: { left: 15, right: 15 }
        });
      }

      // Add footer
      const pageCount = doc.internal.getNumberOfPages();
      for (let i = 1; i <= pageCount; i++) {
        doc.setPage(i);
        doc.setFont('helvetica', 'italic');
        doc.setFontSize(8);
        doc.setTextColor(150, 150, 150);
        doc.text('SchedulEase - Staff Management System', 15, doc.internal.pageSize.height - 10);
        doc.text(`Page ${i} of ${pageCount}`, doc.internal.pageSize.width - 30, doc.internal.pageSize.height - 10);
      }

      resolve(doc);
    };
  });
};

/**
 * Generate a PDF report for all staff members
 * @param {Array} staffList - Array of staff data objects
 * @returns {jsPDF} PDF document
 */
export const generateAllStaffReport = (staffList) => {
  const doc = new jsPDF();

  // Add project logo
  const logoUrl = 'https://i.postimg.cc/3RVtyr13/logo.png';
  const img = new Image();
  img.src = logoUrl;

  // We need to ensure the image is loaded before adding it to the PDF
  return new Promise((resolve) => {
    img.onload = () => {
      // Add logo
      doc.addImage(img, 'PNG', 15, 10, 30, 30);

      // Add project name and tagline
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(22);
      doc.setTextColor(30, 64, 175); // Deep blue (#1E40AF)
      doc.text('SchedulEase', 50, 25);

      doc.setFont('helvetica', 'italic');
      doc.setFontSize(12);
      doc.setTextColor(59, 130, 246); // Bright blue (#3B82F6)
      doc.text('Smart Scheduling', 50, 32);

      // Add report title
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(18);
      doc.setTextColor(0, 0, 0);
      doc.text('Staff Report', 15, 55);

      // Add generation date and summary
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(10);
      doc.setTextColor(100, 100, 100);
      doc.text(`Generated on: ${format(new Date(), 'PPpp')}`, 15, 62);

      // Count lecturers and lab instructors
      const lecturers = staffList.filter(staff => staff.type === 'lecturer').length;
      const labInstructors = staffList.filter(staff => staff.type === 'lab-instructor').length;

      doc.text(`Total Staff: ${staffList.length} (${lecturers} Lecturers, ${labInstructors} Lab Instructors)`, 15, 68);

      // Count staff by specialization
      const specializationCounts = staffList.reduce((acc, staff) => {
        if (staff.specialization) {
          acc[staff.specialization] = (acc[staff.specialization] || 0) + 1;
        }
        return acc;
      }, {});

      let specializationText = 'Specializations: ';
      Object.entries(specializationCounts).forEach(([spec, count], index, array) => {
        specializationText += `${spec} (${count})${index < array.length - 1 ? ', ' : ''}`;
      });

      doc.text(specializationText, 15, 74);

      // Prepare data for table
      const tableData = staffList.map(staff => [
        staff.staffId || 'N/A',
        staff.name,
        staff.email,
        staff.type === 'lab-instructor' ? 'Lab Instructor' : 'Lecturer',
        staff.specialization || 'N/A'
      ]);

      // Add staff table
      autoTable(doc, {
        startY: 80,
        head: [['Staff ID', 'Name', 'Email', 'Type', 'Specialization']],
        body: tableData,
        theme: 'grid',
        headStyles: {
          fillColor: [30, 64, 175], // Deep blue (#1E40AF)
          textColor: [255, 255, 255],
          fontStyle: 'bold'
        },
        alternateRowStyles: {
          fillColor: [237, 242, 255] // Very light blue
        },
        margin: { left: 15, right: 15 },
        styles: {
          fontSize: 8,
          cellPadding: 2
        },
        columnStyles: {
          0: { cellWidth: 25 }, // Staff ID
          1: { cellWidth: 40 }, // Name
          2: { cellWidth: 60 }, // Email
          3: { cellWidth: 30 }, // Type
          4: { cellWidth: 25 }  // Specialization
        }
      });

      // Add footer
      const pageCount = doc.internal.getNumberOfPages();
      for (let i = 1; i <= pageCount; i++) {
        doc.setPage(i);
        doc.setFont('helvetica', 'italic');
        doc.setFontSize(8);
        doc.setTextColor(150, 150, 150);
        doc.text('SchedulEase - Staff Management System', 15, doc.internal.pageSize.height - 10);
        doc.text(`Page ${i} of ${pageCount}`, doc.internal.pageSize.width - 30, doc.internal.pageSize.height - 10);
      }

      resolve(doc);
    };

    // Handle image loading error
    img.onerror = () => {
      // Create PDF without logo
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(22);
      doc.setTextColor(30, 64, 175); // Deep blue (#1E40AF)
      doc.text('SchedulEase', 15, 25);

      doc.setFont('helvetica', 'italic');
      doc.setFontSize(12);
      doc.setTextColor(59, 130, 246); // Bright blue (#3B82F6)
      doc.text('Smart Scheduling', 15, 32);

      // Continue with the rest of the report
      // Add report title
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(18);
      doc.setTextColor(0, 0, 0);
      doc.text('Staff Report', 15, 55);

      // Add generation date and summary
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(10);
      doc.setTextColor(100, 100, 100);
      doc.text(`Generated on: ${format(new Date(), 'PPpp')}`, 15, 62);

      // Count lecturers and lab instructors
      const lecturers = staffList.filter(staff => staff.type === 'lecturer').length;
      const labInstructors = staffList.filter(staff => staff.type === 'lab-instructor').length;

      doc.text(`Total Staff: ${staffList.length} (${lecturers} Lecturers, ${labInstructors} Lab Instructors)`, 15, 68);

      // Count staff by specialization
      const specializationCounts = staffList.reduce((acc, staff) => {
        if (staff.specialization) {
          acc[staff.specialization] = (acc[staff.specialization] || 0) + 1;
        }
        return acc;
      }, {});

      let specializationText = 'Specializations: ';
      Object.entries(specializationCounts).forEach(([spec, count], index, array) => {
        specializationText += `${spec} (${count})${index < array.length - 1 ? ', ' : ''}`;
      });

      doc.text(specializationText, 15, 74);

      // Prepare data for table
      const tableData = staffList.map(staff => [
        staff.staffId || 'N/A',
        staff.name,
        staff.email,
        staff.type === 'lab-instructor' ? 'Lab Instructor' : 'Lecturer',
        staff.specialization || 'N/A'
      ]);

      // Add staff table
      autoTable(doc, {
        startY: 80,
        head: [['Staff ID', 'Name', 'Email', 'Type', 'Specialization']],
        body: tableData,
        theme: 'grid',
        headStyles: {
          fillColor: [30, 64, 175], // Deep blue (#1E40AF)
          textColor: [255, 255, 255],
          fontStyle: 'bold'
        },
        alternateRowStyles: {
          fillColor: [237, 242, 255] // Very light blue
        },
        margin: { left: 15, right: 15 },
        styles: {
          fontSize: 8,
          cellPadding: 2
        },
        columnStyles: {
          0: { cellWidth: 25 }, // Staff ID
          1: { cellWidth: 40 }, // Name
          2: { cellWidth: 60 }, // Email
          3: { cellWidth: 30 }, // Type
          4: { cellWidth: 25 }  // Specialization
        }
      });

      // Add footer
      const pageCount = doc.internal.getNumberOfPages();
      for (let i = 1; i <= pageCount; i++) {
        doc.setPage(i);
        doc.setFont('helvetica', 'italic');
        doc.setFontSize(8);
        doc.setTextColor(150, 150, 150);
        doc.text('SchedulEase - Staff Management System', 15, doc.internal.pageSize.height - 10);
        doc.text(`Page ${i} of ${pageCount}`, doc.internal.pageSize.width - 30, doc.internal.pageSize.height - 10);
      }

      resolve(doc);
    };
  });
};

/**
 * Generate a PDF report for a single course module
 * @param {Object} courseModule - Course module data object
 * @returns {jsPDF} PDF document
 */
export const generateCourseModuleReport = (courseModule) => {
  const doc = new jsPDF();

  // Add project logo
  const logoUrl = 'https://i.postimg.cc/3RVtyr13/logo.png';
  const img = new Image();
  img.src = logoUrl;

  // We need to ensure the image is loaded before adding it to the PDF
  return new Promise((resolve) => {
    img.onload = () => {
      // Add logo
      doc.addImage(img, 'PNG', 15, 10, 30, 30);

      // Add project name and tagline
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(22);
      doc.setTextColor(30, 64, 175); // Deep blue (#1E40AF)
      doc.text('SchedulEase', 50, 25);

      doc.setFont('helvetica', 'italic');
      doc.setFontSize(12);
      doc.setTextColor(59, 130, 246); // Bright blue (#3B82F6)
      doc.text('Smart Scheduling', 50, 32);

      // Add report title
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(18);
      doc.setTextColor(0, 0, 0);
      doc.text('Course Module Report', 15, 55);

      // Add generation date
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(10);
      doc.setTextColor(100, 100, 100);
      doc.text(`Generated on: ${format(new Date(), 'PPpp')}`, 15, 62);

      // Add course module information
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(14);
      doc.setTextColor(0, 0, 0);
      doc.text('Course Module Information', 15, 75);

      // Add course module details
      const courseDetails = [
        ['Code', courseModule.code],
        ['Name', courseModule.name],
        ['Specialization', courseModule.specialization],
        ['Year', courseModule.year.toString()],
        ['Semester', courseModule.semester.toString()],
        ['Duration (Lectures)', `${courseModule.durationWeeks?.lectures || 'N/A'} weeks`],
        ['Duration (Lab)', `${courseModule.durationWeeks?.lab || 'N/A'} weeks`]
      ];

      autoTable(doc, {
        startY: 80,
        head: [['Field', 'Value']],
        body: courseDetails,
        theme: 'grid',
        headStyles: {
          fillColor: [30, 64, 175], // Deep blue (#1E40AF)
          textColor: [255, 255, 255],
          fontStyle: 'bold'
        },
        alternateRowStyles: {
          fillColor: [237, 242, 255] // Very light blue
        },
        margin: { left: 15, right: 15 }
      });

      // Add staff information
      const startY1 = doc.lastAutoTable.finalY + 15;

      doc.setFont('helvetica', 'bold');
      doc.setFontSize(14);
      doc.setTextColor(0, 0, 0);
      doc.text('Staff Assignment', 15, startY1);

      // Add staff details
      const staffDetails = [
        ['Lecturer', courseModule.staff?.name || 'Not assigned'],
        ['Lecturer ID', courseModule.staff?.staffId || 'N/A'],
        ['Lab Instructor', courseModule.labInstructor?.name || 'Not assigned'],
        ['Lab Instructor ID', courseModule.labInstructor?.staffId || 'N/A']
      ];

      autoTable(doc, {
        startY: startY1 + 5,
        head: [['Role', 'Details']],
        body: staffDetails,
        theme: 'grid',
        headStyles: {
          fillColor: [30, 64, 175], // Deep blue (#1E40AF)
          textColor: [255, 255, 255],
          fontStyle: 'bold'
        },
        alternateRowStyles: {
          fillColor: [237, 242, 255] // Very light blue
        },
        margin: { left: 15, right: 15 }
      });

      // Add student groups information
      const startY2 = doc.lastAutoTable.finalY + 15;

      doc.setFont('helvetica', 'bold');
      doc.setFontSize(14);
      doc.setTextColor(0, 0, 0);
      doc.text('Student Groups', 15, startY2);

      // Format student groups data
      const studentGroupsData = courseModule.studentGroups?.map(group => [group]) || [['No student groups assigned']];

      autoTable(doc, {
        startY: startY2 + 5,
        head: [['Student Group']],
        body: studentGroupsData,
        theme: 'grid',
        headStyles: {
          fillColor: [30, 64, 175], // Deep blue (#1E40AF)
          textColor: [255, 255, 255],
          fontStyle: 'bold'
        },
        alternateRowStyles: {
          fillColor: [237, 242, 255] // Very light blue
        },
        margin: { left: 15, right: 15 }
      });

      // Add footer
      const pageCount = doc.internal.getNumberOfPages();
      for (let i = 1; i <= pageCount; i++) {
        doc.setPage(i);
        doc.setFont('helvetica', 'italic');
        doc.setFontSize(8);
        doc.setTextColor(150, 150, 150);
        doc.text('SchedulEase - Course Module Management System', 15, doc.internal.pageSize.height - 10);
        doc.text(`Page ${i} of ${pageCount}`, doc.internal.pageSize.width - 30, doc.internal.pageSize.height - 10);
      }

      resolve(doc);
    };

    // Handle image loading error
    img.onerror = () => {
      // Create PDF without logo
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(22);
      doc.setTextColor(30, 64, 175); // Deep blue (#1E40AF)
      doc.text('SchedulEase', 15, 25);

      doc.setFont('helvetica', 'italic');
      doc.setFontSize(12);
      doc.setTextColor(59, 130, 246); // Bright blue (#3B82F6)
      doc.text('Smart Scheduling', 15, 32);

      // Continue with the rest of the report
      // Add report title
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(18);
      doc.setTextColor(0, 0, 0);
      doc.text('Course Module Report', 15, 55);

      // Add generation date
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(10);
      doc.setTextColor(100, 100, 100);
      doc.text(`Generated on: ${format(new Date(), 'PPpp')}`, 15, 62);

      // Add course module information
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(14);
      doc.setTextColor(0, 0, 0);
      doc.text('Course Module Information', 15, 75);

      // Add course module details
      const courseDetails = [
        ['Code', courseModule.code],
        ['Name', courseModule.name],
        ['Specialization', courseModule.specialization],
        ['Year', courseModule.year.toString()],
        ['Semester', courseModule.semester.toString()],
        ['Duration (Lectures)', `${courseModule.durationWeeks?.lectures || 'N/A'} weeks`],
        ['Duration (Lab)', `${courseModule.durationWeeks?.lab || 'N/A'} weeks`]
      ];

      autoTable(doc, {
        startY: 80,
        head: [['Field', 'Value']],
        body: courseDetails,
        theme: 'grid',
        headStyles: {
          fillColor: [30, 64, 175], // Deep blue (#1E40AF)
          textColor: [255, 255, 255],
          fontStyle: 'bold'
        },
        alternateRowStyles: {
          fillColor: [237, 242, 255] // Very light blue
        },
        margin: { left: 15, right: 15 }
      });

      // Add staff information
      const startY1 = doc.lastAutoTable.finalY + 15;

      doc.setFont('helvetica', 'bold');
      doc.setFontSize(14);
      doc.setTextColor(0, 0, 0);
      doc.text('Staff Assignment', 15, startY1);

      // Add staff details
      const staffDetails = [
        ['Lecturer', courseModule.staff?.name || 'Not assigned'],
        ['Lecturer ID', courseModule.staff?.staffId || 'N/A'],
        ['Lab Instructor', courseModule.labInstructor?.name || 'Not assigned'],
        ['Lab Instructor ID', courseModule.labInstructor?.staffId || 'N/A']
      ];

      autoTable(doc, {
        startY: startY1 + 5,
        head: [['Role', 'Details']],
        body: staffDetails,
        theme: 'grid',
        headStyles: {
          fillColor: [30, 64, 175], // Deep blue (#1E40AF)
          textColor: [255, 255, 255],
          fontStyle: 'bold'
        },
        alternateRowStyles: {
          fillColor: [237, 242, 255] // Very light blue
        },
        margin: { left: 15, right: 15 }
      });

      // Add student groups information
      const startY2 = doc.lastAutoTable.finalY + 15;

      doc.setFont('helvetica', 'bold');
      doc.setFontSize(14);
      doc.setTextColor(0, 0, 0);
      doc.text('Student Groups', 15, startY2);

      // Format student groups data
      const studentGroupsData = courseModule.studentGroups?.map(group => [group]) || [['No student groups assigned']];

      autoTable(doc, {
        startY: startY2 + 5,
        head: [['Student Group']],
        body: studentGroupsData,
        theme: 'grid',
        headStyles: {
          fillColor: [30, 64, 175], // Deep blue (#1E40AF)
          textColor: [255, 255, 255],
          fontStyle: 'bold'
        },
        alternateRowStyles: {
          fillColor: [237, 242, 255] // Very light blue
        },
        margin: { left: 15, right: 15 }
      });

      // Add footer
      const pageCount = doc.internal.getNumberOfPages();
      for (let i = 1; i <= pageCount; i++) {
        doc.setPage(i);
        doc.setFont('helvetica', 'italic');
        doc.setFontSize(8);
        doc.setTextColor(150, 150, 150);
        doc.text('SchedulEase - Course Module Management System', 15, doc.internal.pageSize.height - 10);
        doc.text(`Page ${i} of ${pageCount}`, doc.internal.pageSize.width - 30, doc.internal.pageSize.height - 10);
      }

      resolve(doc);
    };
  });
};

/**
 * Generate a PDF report for all course modules
 * @param {Array} courseModules - Array of course module data objects
 * @returns {jsPDF} PDF document
 */
export const generateAllCourseModulesReport = (courseModules) => {
  const doc = new jsPDF();

  // Add project logo
  const logoUrl = 'https://i.postimg.cc/3RVtyr13/logo.png';
  const img = new Image();
  img.src = logoUrl;

  // We need to ensure the image is loaded before adding it to the PDF
  return new Promise((resolve) => {
    img.onload = () => {
      // Add logo
      doc.addImage(img, 'PNG', 15, 10, 30, 30);

      // Add project name and tagline
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(22);
      doc.setTextColor(30, 64, 175); // Deep blue (#1E40AF)
      doc.text('SchedulEase', 50, 25);

      doc.setFont('helvetica', 'italic');
      doc.setFontSize(12);
      doc.setTextColor(59, 130, 246); // Bright blue (#3B82F6)
      doc.text('Smart Scheduling', 50, 32);

      // Add report title
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(18);
      doc.setTextColor(0, 0, 0);
      doc.text('Course Modules Report', 15, 55);

      // Add generation date and summary
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(10);
      doc.setTextColor(100, 100, 100);
      doc.text(`Generated on: ${format(new Date(), 'PPpp')}`, 15, 62);

      // Count modules by specialization
      const specializationCounts = courseModules.reduce((acc, module) => {
        acc[module.specialization] = (acc[module.specialization] || 0) + 1;
        return acc;
      }, {});

      // Count modules by year
      const yearCounts = courseModules.reduce((acc, module) => {
        const key = `Year ${module.year}`;
        acc[key] = (acc[key] || 0) + 1;
        return acc;
      }, {});

      // Count modules by semester
      const semesterCounts = courseModules.reduce((acc, module) => {
        const key = `Semester ${module.semester}`;
        acc[key] = (acc[key] || 0) + 1;
        return acc;
      }, {});

      doc.text(`Total Course Modules: ${courseModules.length}`, 15, 68);

      let specializationText = 'Specializations: ';
      Object.entries(specializationCounts).forEach(([spec, count], index, array) => {
        specializationText += `${spec} (${count})${index < array.length - 1 ? ', ' : ''}`;
      });

      doc.text(specializationText, 15, 74);

      // Prepare data for table
      const tableData = courseModules.map(module => [
        module.code,
        module.name,
        module.specialization,
        `Year ${module.year}, Semester ${module.semester}`,
        module.staff?.name || 'Not assigned',
        module.labInstructor?.name || 'Not assigned'
      ]);

      // Add course modules table
      autoTable(doc, {
        startY: 80,
        head: [['Code', 'Name', 'Spec', 'Year & Sem', 'Lecturer', 'Lab Instructor']],
        body: tableData,
        theme: 'grid',
        headStyles: {
          fillColor: [30, 64, 175], // Deep blue (#1E40AF)
          textColor: [255, 255, 255],
          fontStyle: 'bold'
        },
        alternateRowStyles: {
          fillColor: [237, 242, 255] // Very light blue
        },
        margin: { left: 15, right: 15 },
        styles: {
          fontSize: 8,
          cellPadding: 2
        },
        columnStyles: {
          0: { cellWidth: 25 }, // Code
          1: { cellWidth: 40 }, // Name
          2: { cellWidth: 15 }, // Specialization
          3: { cellWidth: 25 }, // Year & Semester
          4: { cellWidth: 35 }, // Lecturer
          5: { cellWidth: 35 }  // Lab Instructor
        }
      });

      // Add footer
      const pageCount = doc.internal.getNumberOfPages();
      for (let i = 1; i <= pageCount; i++) {
        doc.setPage(i);
        doc.setFont('helvetica', 'italic');
        doc.setFontSize(8);
        doc.setTextColor(150, 150, 150);
        doc.text('SchedulEase - Course Module Management System', 15, doc.internal.pageSize.height - 10);
        doc.text(`Page ${i} of ${pageCount}`, doc.internal.pageSize.width - 30, doc.internal.pageSize.height - 10);
      }

      resolve(doc);
    };

    // Handle image loading error
    img.onerror = () => {
      // Create PDF without logo
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(22);
      doc.setTextColor(30, 64, 175); // Deep blue (#1E40AF)
      doc.text('SchedulEase', 15, 25);

      doc.setFont('helvetica', 'italic');
      doc.setFontSize(12);
      doc.setTextColor(59, 130, 246); // Bright blue (#3B82F6)
      doc.text('Smart Scheduling', 15, 32);

      // Continue with the rest of the report
      // Add report title
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(18);
      doc.setTextColor(0, 0, 0);
      doc.text('Course Modules Report', 15, 55);

      // Add generation date and summary
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(10);
      doc.setTextColor(100, 100, 100);
      doc.text(`Generated on: ${format(new Date(), 'PPpp')}`, 15, 62);

      // Count modules by specialization
      const specializationCounts = courseModules.reduce((acc, module) => {
        acc[module.specialization] = (acc[module.specialization] || 0) + 1;
        return acc;
      }, {});

      // Count modules by year
      const yearCounts = courseModules.reduce((acc, module) => {
        const key = `Year ${module.year}`;
        acc[key] = (acc[key] || 0) + 1;
        return acc;
      }, {});

      // Count modules by semester
      const semesterCounts = courseModules.reduce((acc, module) => {
        const key = `Semester ${module.semester}`;
        acc[key] = (acc[key] || 0) + 1;
        return acc;
      }, {});

      doc.text(`Total Course Modules: ${courseModules.length}`, 15, 68);

      let specializationText = 'Specializations: ';
      Object.entries(specializationCounts).forEach(([spec, count], index, array) => {
        specializationText += `${spec} (${count})${index < array.length - 1 ? ', ' : ''}`;
      });

      doc.text(specializationText, 15, 74);

      // Prepare data for table
      const tableData = courseModules.map(module => [
        module.code,
        module.name,
        module.specialization,
        `Year ${module.year}, Semester ${module.semester}`,
        module.staff?.name || 'Not assigned',
        module.labInstructor?.name || 'Not assigned'
      ]);

      // Add course modules table
      autoTable(doc, {
        startY: 80,
        head: [['Code', 'Name', 'Spec', 'Year & Sem', 'Lecturer', 'Lab Instructor']],
        body: tableData,
        theme: 'grid',
        headStyles: {
          fillColor: [30, 64, 175], // Deep blue (#1E40AF)
          textColor: [255, 255, 255],
          fontStyle: 'bold'
        },
        alternateRowStyles: {
          fillColor: [237, 242, 255] // Very light blue
        },
        margin: { left: 15, right: 15 },
        styles: {
          fontSize: 8,
          cellPadding: 2
        },
        columnStyles: {
          0: { cellWidth: 25 }, // Code
          1: { cellWidth: 40 }, // Name
          2: { cellWidth: 15 }, // Specialization
          3: { cellWidth: 25 }, // Year & Semester
          4: { cellWidth: 35 }, // Lecturer
          5: { cellWidth: 35 }  // Lab Instructor
        }
      });

      // Add footer
      const pageCount = doc.internal.getNumberOfPages();
      for (let i = 1; i <= pageCount; i++) {
        doc.setPage(i);
        doc.setFont('helvetica', 'italic');
        doc.setFontSize(8);
        doc.setTextColor(150, 150, 150);
        doc.text('SchedulEase - Course Module Management System', 15, doc.internal.pageSize.height - 10);
        doc.text(`Page ${i} of ${pageCount}`, doc.internal.pageSize.width - 30, doc.internal.pageSize.height - 10);
      }

      resolve(doc);
    };
  });
};