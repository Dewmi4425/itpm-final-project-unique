const CourseModule = require('../models/courseModuleModel');
const Hall = require('../models/hallModel');
const Staff = require('../models/staffModel');
const Student = require('../models/studentModel');
const Timetable = require('../models/timetableModel');
const { checkSlotConflicts, checkBatchConflicts } = require('../utils/timetableConflictChecker');

// Time slots for scheduling (9 AM to 5 PM)
const TIME_SLOTS = [
  { start: '09:00', end: '10:00' },
  { start: '10:00', end: '11:00' },
  { start: '11:00', end: '12:00' },
  // Lunch break (12-1 PM) - explicitly defined for validation
  { start: '12:00', end: '13:00', isLunch: true },
  { start: '13:00', end: '14:00' },
  { start: '14:00', end: '15:00' },
  { start: '15:00', end: '16:00' },
  { start: '16:00', end: '17:00' }
];

// Log the time slots for debugging
console.log('Time slots for scheduling:');
TIME_SLOTS.forEach((slot, index) => {
  console.log(`Slot ${index}: ${slot.start} - ${slot.end}`);
});

// Days of the week for scheduling
const DAYS = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday'];

/**
 * Fetch all required data for timetable generation
 * @param {Number} academicYear - Academic year (1-4)
 * @param {Number} semester - Semester (1-2)
 * @returns {Object} Object containing all required data
 */
async function fetchData(academicYear, semester) {
  try {
    // Ensure MongoDB connection is ready before performing any operations
    if (require('mongoose').connection.readyState !== 1) {
      console.log('MongoDB connection not ready. Waiting for connection...');
      // Wait for connection to be established
      await new Promise(resolve => setTimeout(resolve, 2000));

      // Check again
      if (require('mongoose').connection.readyState !== 1) {
        throw new Error('MongoDB connection not established. Cannot fetch data.');
      }
    }

    console.log('MongoDB connection ready. Proceeding with data fetch...');

    // Fetch course modules for the given academic year and semester
    const courseModules = await CourseModule.find({
      year: academicYear,
      semester: semester
    })
    .populate('staff', 'name staffId type specialization availability')
    .populate('labInstructor', 'name staffId type specialization availability');

    console.log(`Found ${courseModules.length} course modules for Year ${academicYear}, Semester ${semester}`);

    // Fetch all halls
    const halls = await Hall.find();
    const lectureHalls = halls.filter(hall => hall.type === 'lecture');
    const labHalls = halls.filter(hall => hall.type === 'lab');

    console.log(`Found ${halls.length} halls (${lectureHalls.length} lecture halls, ${labHalls.length} lab halls)`);

    // Fetch all staff
    const staff = await Staff.find();
    console.log(`Found ${staff.length} staff members`);

    // Fetch student groups for the given academic year and semester
    const studentGroups = await Student.aggregate([
      {
        $match: {
          academicYear: academicYear,
          semester: semester,
          groupCode: { $ne: null }
        }
      },
      {
        $group: {
          _id: '$groupCode',
          count: { $sum: 1 },
          specialization: { $first: '$specialization' }
        }
      }
    ]);

    console.log(`Found ${studentGroups.length} student groups for Year ${academicYear}, Semester ${semester}`);

    return {
      courseModules,
      halls: {
        all: halls,
        lecture: lectureHalls,
        lab: labHalls
      },
      staff,
      studentGroups
    };
  } catch (error) {
    console.error('Error fetching data:', error);
    throw error;
  }
}

/**
 * Check if a staff member is available at a given day and time
 * @param {Object} staff - Staff object with availability
 * @param {String} day - Day of the week
 * @param {Object} timeSlot - Time slot object with start and end times
 * @returns {Boolean} True if staff is available, false otherwise
 */
function isStaffAvailable(staff, day, timeSlot) {
  if (!staff || !staff.availability) return false;

  // Check if the staff has availability for the given day
  const dayAvailability = staff.availability[day];
  if (!dayAvailability || !Array.isArray(dayAvailability) || dayAvailability.length === 0) {
    return false;
  }

  // Check if the staff is available during the given time slot
  return dayAvailability.some(slot => {
    return slot.start <= timeSlot.start && slot.end >= timeSlot.end;
  });
}

/**
 * Check if a hall is available at a given day and time
 * @param {Object} hall - Hall object
 * @param {String} day - Day of the week
 * @param {Object} timeSlot - Time slot object with start and end times
 * @param {Array} assignedSlots - Array of already assigned slots
 * @returns {Boolean} True if hall is available, false otherwise
 */
function isHallAvailable(hall, day, timeSlot, assignedSlots) {
  // Check if the hall is already booked for this time slot
  return !assignedSlots.some(slot =>
    slot.location.toString() === hall._id.toString() &&
    slot.day === day &&
    ((slot.startTime <= timeSlot.start && slot.endTime > timeSlot.start) ||
     (slot.startTime < timeSlot.end && slot.endTime >= timeSlot.end) ||
     (slot.startTime >= timeSlot.start && slot.endTime <= timeSlot.end) ||
     (timeSlot.start <= slot.startTime && timeSlot.end > slot.startTime) ||
     (timeSlot.start < slot.endTime && timeSlot.end >= slot.endTime))
  );
}

/**
 * Check if a student group is available at a given day and time
 * @param {String} groupCode - Student group code
 * @param {String} day - Day of the week
 * @param {Object} timeSlot - Time slot object with start and end times
 * @param {Array} assignedSlots - Array of already assigned slots
 * @returns {Boolean} True if student group is available, false otherwise
 */
function isStudentGroupAvailable(groupCode, day, timeSlot, assignedSlots) {
  // Check if the student group is already booked for this time slot
  return !assignedSlots.some(slot =>
    slot.studentGroup === groupCode &&
    slot.day === day &&
    ((slot.startTime <= timeSlot.start && slot.endTime > timeSlot.start) ||
     (slot.startTime < timeSlot.end && slot.endTime >= timeSlot.end) ||
     (slot.startTime >= timeSlot.start && slot.endTime <= timeSlot.end) ||
     (timeSlot.start <= slot.startTime && timeSlot.end > slot.startTime) ||
     (timeSlot.start < slot.endTime && timeSlot.end >= slot.endTime))
  );
}

/**
 * Generate timetables for all student groups in a single operation
 * @param {Number} academicYear - Academic year (1-4)
 * @param {Number} semester - Semester (1-2)
 * @returns {Object} Object containing generated timetables and status
 */
async function generateTimetables(academicYear, semester) {
  try {
    console.log(`Generating timetables for Year ${academicYear}, Semester ${semester}...`);

    // Ensure MongoDB connection is ready before proceeding
    if (require('mongoose').connection.readyState !== 1) {
      console.log('MongoDB connection not ready. Waiting for connection...');
      // Wait for connection to be established
      await new Promise(resolve => setTimeout(resolve, 2000));

      // Check again
      if (require('mongoose').connection.readyState !== 1) {
        throw new Error('MongoDB connection not established. Cannot generate timetables.');
      }
    }

    console.log('MongoDB connection ready. Proceeding with timetable generation...');
    console.log(`Fetching data for Year ${academicYear}, Semester ${semester}...`);

    // Fetch all required data
    const data = await fetchData(academicYear, semester);

    console.log('Data fetched successfully');
    console.log(`Student Groups: ${data.studentGroups.length}`);
    console.log(`Course Modules: ${data.courseModules.length}`);
    console.log(`Halls: ${data.halls.all.length}`);
    console.log(`Staff: ${data.staff.length}`);

    // Clear existing timetables for this academic year and semester
    await Timetable.deleteMany({ academicYear, semester });
    console.log(`Cleared existing timetables for Year ${academicYear}, Semester ${semester}`);

    // Initialize timetables for each student group
    const timetables = [];
    const allAssignedSlots = [];

    // Create empty timetables for all student groups
    const timetablesByGroup = {};
    for (const group of data.studentGroups) {
      const groupCode = group._id;
      const specialization = group.specialization;

      console.log(`Creating timetable for student group ${groupCode} (${specialization})...`);

      const timetable = new Timetable({
        name: `Timetable for ${groupCode}`,
        academicYear,
        semester,
        specialization,
        studentGroup: groupCode,
        slots: []
      });

      timetablesByGroup[groupCode] = timetable;
    }

    // Group course modules by specialization
    const modulesBySpecialization = {};
    for (const module of data.courseModules) {
      if (!module.specialization) continue;

      if (!modulesBySpecialization[module.specialization]) {
        modulesBySpecialization[module.specialization] = [];
      }

      modulesBySpecialization[module.specialization].push(module);
    }

    // Process all course modules for all specializations
    for (const specialization in modulesBySpecialization) {
      const modules = modulesBySpecialization[specialization];
      console.log(`Processing ${modules.length} modules for specialization ${specialization}...`);

      // Get all student groups for this specialization
      const groupsForSpecialization = data.studentGroups.filter(group =>
        group.specialization === specialization
      );

      if (groupsForSpecialization.length === 0) {
        console.log(`No student groups found for specialization ${specialization}`);
        continue;
      }

      console.log(`Found ${groupsForSpecialization.length} student groups for specialization ${specialization}`);

      // Process each course module
      for (const module of modules) {
        // Skip if no staff assigned
        if (!module.staff) {
          console.log(`Skipping module ${module.code} as it has no staff assigned`);
          continue;
        }

        // Process each student group for this specialization
        for (const group of groupsForSpecialization) {
          const groupCode = group._id;
          const timetable = timetablesByGroup[groupCode];

          // Schedule lecture sessions
          if (module.durationWeeks && module.durationWeeks.lectures > 0) {
            // Try to find a suitable time slot, hall, and staff for lectures
            const lectureSlot = await findSuitableTimeSlot(
              module,
              'lecture',
              data.halls.lecture,
              module.staff,
              groupCode,
              allAssignedSlots
            );

            if (lectureSlot) {
              timetable.slots.push(lectureSlot);
              allAssignedSlots.push(lectureSlot);
            } else {
              console.log(`Could not find suitable time slot for ${module.code} lecture for group ${groupCode}`);
            }
          }

          // Schedule lab sessions
          if (module.durationWeeks && module.durationWeeks.lab > 0 && module.labInstructor) {
            // Try to find a suitable time slot, hall, and staff for labs
            const labSlot = await findSuitableTimeSlot(
              module,
              'lab',
              data.halls.lab,
              module.labInstructor,
              groupCode,
              allAssignedSlots
            );

            if (labSlot) {
              timetable.slots.push(labSlot);
              allAssignedSlots.push(labSlot);
            } else {
              console.log(`Could not find suitable time slot for ${module.code} lab for group ${groupCode}`);
            }
          }
        }
      }
    }

    // Collect all timetables with at least one slot
    for (const groupCode in timetablesByGroup) {
      const timetable = timetablesByGroup[groupCode];
      if (timetable.slots.length > 0) {
        timetables.push(timetable);
      }
    }

    // Add lunch time slot to each timetable
    for (const timetable of timetables) {
      // Add lunch time slot for each day that has sessions
      const days = [...new Set(timetable.slots.map(slot => slot.day))];

      for (const day of days) {
        // Add lunch time slot (12:00 - 13:00)
        timetable.slots.push({
          day,
          startTime: '12:00',
          endTime: '13:00',
          courseModule: null,
          courseCode: 'LUNCH',
          courseName: 'Lunch Break',
          sessionType: 'lunch',
          staff: null,
          staffName: 'N/A',
          location: null,
          locationName: 'Cafeteria',
          studentGroup: timetable.studentGroup
        });
      }
    }

    // Final conflict check before saving
    console.log('Performing final conflict check on all timetable slots...');

    // Collect all slots from all timetables
    const allSlots = [];
    for (const timetable of timetables) {
      for (const slot of timetable.slots) {
        // Skip lunch slots as they don't need conflict checking
        if (slot.sessionType === 'lunch') continue;

        allSlots.push({
          day: slot.day,
          startTime: slot.startTime,
          endTime: slot.endTime,
          staffId: slot.staff,
          locationId: slot.location,
          studentGroup: slot.studentGroup
        });
      }
    }

    // Check for conflicts in all slots
    if (allSlots.length > 0) {
      try {
        const conflictResult = await checkBatchConflicts(allSlots);

        if (conflictResult.hasConflict) {
          console.warn('WARNING: Conflicts detected in final timetable:');
          console.warn(conflictResult.message);

          // Log detailed conflict information
          conflictResult.conflicts.forEach((conflictItem, index) => {
            console.warn(`Conflict ${index + 1}:`);
            console.warn(`- Slot: ${conflictItem.slot.day} ${conflictItem.slot.startTime}-${conflictItem.slot.endTime}`);
            console.warn('- Conflicts with:');

            conflictItem.conflicts.forEach((conflict, i) => {
              console.warn(`  ${i + 1}. ${conflict.courseCode} (${conflict.sessionType})`);
              console.warn(`     Time: ${conflict.day} ${conflict.time}`);

              if (conflict.staffConflict) {
                console.warn(`     Staff conflict: ${conflict.staffName}`);
              }

              if (conflict.locationConflict) {
                console.warn(`     Location conflict: ${conflict.locationName}`);
              }

              if (conflict.studentGroupConflict) {
                console.warn(`     Student group conflict: ${conflict.studentGroup}`);
              }
            });
          });
        } else {
          console.log('No conflicts detected in final timetable. All slots are conflict-free!');
        }
      } catch (error) {
        console.error('Error performing final conflict check:', error);
      }
    }

    // Save timetables to database
    if (timetables.length > 0) {
      await Timetable.insertMany(timetables);
      console.log(`Saved ${timetables.length} timetables to database`);
    }

    return {
      success: true,
      count: timetables.length,
      timetablesWithSlots: timetables.filter(t => t.slots.length > 0).length
    };
  } catch (error) {
    console.error('Error generating timetables:', error);
    return {
      success: false,
      error: error.message
    };
  }
}

/**
 * Find a suitable time slot for a course session
 * @param {Object} module - Course module
 * @param {String} sessionType - Session type (lecture/lab)
 * @param {Array} halls - Available halls
 * @param {Object} staffMember - Staff member
 * @param {String} groupCode - Student group code
 * @param {Array} assignedSlots - Already assigned slots
 * @returns {Promise<Object|null>} Slot object if found, null otherwise
 */
async function findSuitableTimeSlot(module, sessionType, halls, staffMember, groupCode, assignedSlots) {
  console.log(`Finding suitable time slot for ${module.code} (${sessionType}) for group ${groupCode}...`);
  console.log(`Staff member: ${staffMember.name}, Staff ID: ${staffMember.staffId}`);
  console.log(`Available halls: ${halls.length}`);

  // Determine required consecutive hours based on session type
  // Lectures should be 3 hours, labs should be 2 hours
  const requiredHours = sessionType === 'lecture' ? 3 : 2;
  console.log(`Required consecutive hours for ${module.code} (${sessionType}): ${requiredHours}`);

  // Try each day
  for (const day of DAYS) {
    // Try each time slot as a starting point
    for (let i = 0; i <= TIME_SLOTS.length - requiredHours; i++) {
      // Skip lunch hour and any slot that would overlap with lunch
      if (TIME_SLOTS[i].isLunch) continue;

      // Check if any of the consecutive slots would include or overlap with lunch hour
      let overlapsWithLunch = false;
      for (let j = 0; j < requiredHours; j++) {
        // Check if this slot is lunch or beyond the array bounds
        if (i + j >= TIME_SLOTS.length || TIME_SLOTS[i + j].isLunch) {
          overlapsWithLunch = true;
          break;
        }

        // For lecture sessions (3 hours), if starting at 10:00, it would end at 13:00
        // which overlaps with lunch (12:00-13:00)
        if (TIME_SLOTS[i].start === '10:00' && requiredHours === 3) {
          overlapsWithLunch = true;
          break;
        }

        // For any session, if it starts at 11:00 and is more than 1 hour, it would overlap with lunch
        if (TIME_SLOTS[i].start === '11:00' && requiredHours > 1) {
          overlapsWithLunch = true;
          break;
        }
      }
      if (overlapsWithLunch) continue;

      // Get the start and end times for the consecutive slots
      const startTime = TIME_SLOTS[i].start;
      const endTime = TIME_SLOTS[i + requiredHours - 1].end;

      console.log(`Trying time slot: ${startTime} - ${endTime} (${requiredHours} hours) for ${module.code} (${sessionType})`);

      // Check if staff is available for all consecutive hours
      let staffAvailable = true;
      for (let j = 0; j < requiredHours; j++) {
        if (i + j < TIME_SLOTS.length && !isStaffAvailable(staffMember, day, TIME_SLOTS[i + j])) {
          staffAvailable = false;
          break;
        }
      }

      if (!staffAvailable) {
        console.log(`Staff ${staffMember.name} not available on ${day} at ${startTime}-${endTime}`);
        continue;
      }

      console.log(`Staff ${staffMember.name} is available on ${day} at ${startTime}-${endTime}`);

      // Try each hall
      for (const hall of halls) {
        // Check if hall is available for all consecutive hours
        let hallAvailable = true;
        for (let j = 0; j < requiredHours; j++) {
          if (i + j < TIME_SLOTS.length && !isHallAvailable(hall, day, TIME_SLOTS[i + j], assignedSlots)) {
            hallAvailable = false;
            break;
          }
        }

        if (!hallAvailable) {
          console.log(`Hall ${hall.name} not available on ${day} at ${startTime}-${endTime}`);
          continue;
        }

        console.log(`Hall ${hall.name} is available on ${day} at ${startTime}-${endTime}`);

        // Check if student group is available for all consecutive hours
        let studentGroupAvailable = true;
        for (let j = 0; j < requiredHours; j++) {
          if (i + j < TIME_SLOTS.length && !isStudentGroupAvailable(groupCode, day, TIME_SLOTS[i + j], assignedSlots)) {
            studentGroupAvailable = false;
            break;
          }
        }

        if (!studentGroupAvailable) {
          console.log(`Student group ${groupCode} not available on ${day} at ${startTime}-${endTime}`);
          continue;
        }

        console.log(`Student group ${groupCode} is available on ${day} at ${startTime}-${endTime}`);

        // If we get here, we have a potentially suitable slot
        console.log(`Found potentially suitable slot for ${module.code} (${sessionType}) on ${day} at ${startTime}-${endTime} in ${hall.name} with ${staffMember.name}`);

        // Create the timetable slot with the correct duration
        const slot = {
          day,
          startTime: startTime,
          endTime: endTime,
          courseModule: module._id,
          courseCode: module.code,
          courseName: module.name,
          sessionType,
          staff: staffMember._id,
          staffName: staffMember.name,
          location: hall._id,
          locationName: hall.name,
          studentGroup: groupCode,
          duration: requiredHours // Add duration to help with display
        };

        // Double-check for conflicts using the conflict checker
        try {
          const conflictCheck = await checkSlotConflicts({
            day,
            startTime,
            endTime,
            staffId: staffMember._id,
            locationId: hall._id,
            studentGroup: groupCode
          });

          if (conflictCheck.hasConflict) {
            console.log(`Conflict detected for ${module.code} (${sessionType}) on ${day} at ${startTime}-${endTime}:`);
            console.log(conflictCheck.message);
            continue; // Try next hall
          }

          // No conflicts found, this slot is good to use
          console.log(`No conflicts found. Created slot for ${module.code} (${sessionType}) with duration ${requiredHours} hours: ${startTime} - ${endTime}`);
          return slot;
        } catch (error) {
          console.error(`Error checking conflicts for ${module.code} (${sessionType}):`, error);
          // If there's an error in conflict checking, we'll still use the slot
          // but log the error for debugging
          console.log(`Created slot for ${module.code} (${sessionType}) with duration ${requiredHours} hours: ${startTime} - ${endTime} (conflict check failed)`);
          return slot;
        }
      }
    }
  }

  console.log(`No suitable slot found for ${module.code} (${sessionType}) for group ${groupCode}`);

  // No suitable slot found
  return null;
}

/**
 * Generate timetables for all academic years and semesters
 * @returns {Object} Object containing generated timetables and status
 */
async function generateAllTimetables() {
  try {
    console.log('Generating timetables for all academic years and semesters...');

    // Ensure MongoDB connection is ready before proceeding
    if (require('mongoose').connection.readyState !== 1) {
      console.log('MongoDB connection not ready. Waiting for connection...');
      // Wait for connection to be established
      await new Promise(resolve => setTimeout(resolve, 2000));

      // Check again
      if (require('mongoose').connection.readyState !== 1) {
        throw new Error('MongoDB connection not established. Cannot generate all timetables.');
      }
    }

    console.log('MongoDB connection ready. Proceeding with all timetable generation...');

    // Get all unique academic year and semester combinations from students
    const academicYearSemesters = await Student.aggregate([
      {
        $match: {
          groupCode: { $ne: null }
        }
      },
      {
        $group: {
          _id: {
            academicYear: '$academicYear',
            semester: '$semester'
          }
        }
      },
      {
        $sort: {
          '_id.academicYear': 1,
          '_id.semester': 1
        }
      }
    ]);

    console.log(`Found ${academicYearSemesters.length} academic year/semester combinations`);

    // Clear all existing timetables
    await Timetable.deleteMany({});
    console.log('Cleared all existing timetables');

    let totalTimetables = 0;
    let totalTimetablesWithSlots = 0;

    // Generate timetables for each academic year and semester
    for (const combo of academicYearSemesters) {
      const academicYear = combo._id.academicYear;
      const semester = combo._id.semester;

      console.log(`Processing Year ${academicYear}, Semester ${semester}...`);

      // Check if there are course modules for this combination
      const courseModules = await CourseModule.find({
        year: academicYear,
        semester: semester
      });

      if (courseModules.length === 0) {
        console.log(`No course modules found for Year ${academicYear}, Semester ${semester}. Skipping.`);
        continue;
      }

      // Generate timetables for this combination
      const result = await generateTimetables(academicYear, semester);

      if (result.success) {
        totalTimetables += result.count;
        totalTimetablesWithSlots += result.timetablesWithSlots;
        console.log(`Successfully generated ${result.count} timetables for Year ${academicYear}, Semester ${semester}`);
      } else {
        console.error(`Error generating timetables for Year ${academicYear}, Semester ${semester}: ${result.error}`);
      }
    }

    return {
      success: true,
      count: totalTimetables,
      timetablesWithSlots: totalTimetablesWithSlots
    };
  } catch (error) {
    console.error('Error generating all timetables:', error);
    return {
      success: false,
      error: error.message
    };
  }
}

module.exports = {
  generateTimetables,
  generateAllTimetables,
  fetchData
};
