/**
 * Timetable Conflict Checker Utility
 * 
 * This utility provides functions to check for conflicts in timetable scheduling.
 * It ensures that staff, locations, and student groups are not double-booked.
 */

const Timetable = require('../models/timetableModel');

/**
 * Convert time string (HH:MM) to minutes for easier comparison
 * @param {String} timeStr - Time string in format HH:MM
 * @returns {Number} - Time in minutes
 */
const timeToMinutes = (timeStr) => {
  const [hours, minutes] = timeStr.split(':').map(Number);
  return hours * 60 + minutes;
};

/**
 * Check if two time ranges overlap
 * @param {String} start1 - Start time 1 (HH:MM)
 * @param {String} end1 - End time 1 (HH:MM)
 * @param {String} start2 - Start time 2 (HH:MM)
 * @param {String} end2 - End time 2 (HH:MM)
 * @returns {Boolean} - Whether the time ranges overlap
 */
const timesOverlap = (start1, end1, start2, end2) => {
  const s1 = timeToMinutes(start1);
  const e1 = timeToMinutes(end1);
  const s2 = timeToMinutes(start2);
  const e2 = timeToMinutes(end2);

  // Check for overlap: one range starts before the other ends
  return (s1 < e2 && e1 > s2);
};

/**
 * Check for conflicts with a proposed new timetable slot
 * @param {Object} newSlot - The proposed new slot with properties:
 *   - day: String (monday, tuesday, etc.)
 *   - startTime: String (HH:MM)
 *   - endTime: String (HH:MM)
 *   - staffId: ObjectId
 *   - locationId: ObjectId
 *   - studentGroup: String
 * @param {String} [excludeTimetableId] - Optional timetable ID to exclude from conflict checking
 * @returns {Promise<Object>} - Result object with:
 *   - hasConflict: Boolean
 *   - conflicts: Array of conflict objects
 *   - message: String description of conflicts
 */
const checkSlotConflicts = async (newSlot, excludeTimetableId = null) => {
  try {
    // Normalize day to lowercase
    const day = newSlot.day.toLowerCase();
    const { startTime, endTime, staffId, locationId, studentGroup } = newSlot;

    // Validate inputs
    if (!day || !startTime || !endTime || !staffId || !locationId || !studentGroup) {
      throw new Error('Missing required slot information');
    }

    // Validate day
    const validDays = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday'];
    if (!validDays.includes(day)) {
      throw new Error(`Invalid day: ${day}. Must be one of: ${validDays.join(', ')}`);
    }

    // Validate time format
    const timeRegex = /^([01]\d|2[0-3]):([0-5]\d)$/;
    if (!timeRegex.test(startTime) || !timeRegex.test(endTime)) {
      throw new Error('Invalid time format. Use HH:MM in 24-hour format');
    }

    // Validate time logic
    if (timeToMinutes(startTime) >= timeToMinutes(endTime)) {
      throw new Error('End time must be after start time');
    }

    // Build the query to find potential conflicts
    // We're looking for any timetable slots that:
    // 1. Are on the same day
    // 2. Have overlapping time ranges
    // 3. Use the same staff, location, or student group
    const query = {
      'slots.day': day,
      $or: [
        { 'slots.staff': staffId },         // Same staff
        { 'slots.location': locationId },   // Same location
        { 'slots.studentGroup': studentGroup } // Same student group
      ]
    };

    // Exclude the specified timetable if provided
    if (excludeTimetableId) {
      query._id = { $ne: excludeTimetableId };
    }

    // Find all timetables that might have conflicts
    const timetables = await Timetable.find(query);

    // Initialize results
    const conflicts = [];
    let hasConflict = false;

    // Check each timetable for conflicts
    for (const timetable of timetables) {
      // Check each slot in the timetable
      for (const slot of timetable.slots) {
        // Skip if not on the same day
        if (slot.day !== day) continue;

        // Check if times overlap
        if (timesOverlap(startTime, endTime, slot.startTime, slot.endTime)) {
          // Check for specific resource conflicts
          const staffConflict = slot.staff && slot.staff.toString() === staffId.toString();
          const locationConflict = slot.location && slot.location.toString() === locationId.toString();
          const studentGroupConflict = slot.studentGroup === studentGroup;

          if (staffConflict || locationConflict || studentGroupConflict) {
            hasConflict = true;
            
            // Create conflict object with details
            conflicts.push({
              timetableId: timetable._id,
              timetableName: timetable.name,
              slotId: slot._id,
              day: slot.day,
              time: `${slot.startTime} - ${slot.endTime}`,
              courseCode: slot.courseCode,
              courseName: slot.courseName,
              sessionType: slot.sessionType,
              staffConflict,
              locationConflict,
              studentGroupConflict,
              staffName: slot.staffName,
              locationName: slot.locationName,
              studentGroup: slot.studentGroup
            });
          }
        }
      }
    }

    // Generate a descriptive message
    let message = '';
    if (hasConflict) {
      const staffConflicts = conflicts.filter(c => c.staffConflict).length;
      const locationConflicts = conflicts.filter(c => c.locationConflict).length;
      const studentGroupConflicts = conflicts.filter(c => c.studentGroupConflict).length;
      
      message = `Found ${conflicts.length} conflict(s): `;
      
      if (staffConflicts > 0) {
        message += `${staffConflicts} staff conflict(s), `;
      }
      
      if (locationConflicts > 0) {
        message += `${locationConflicts} location conflict(s), `;
      }
      
      if (studentGroupConflicts > 0) {
        message += `${studentGroupConflicts} student group conflict(s), `;
      }
      
      // Remove trailing comma and space
      message = message.replace(/, $/, '');
    } else {
      message = 'No conflicts found';
    }

    return {
      hasConflict,
      conflicts,
      message
    };
  } catch (error) {
    console.error('Error checking for timetable conflicts:', error);
    throw error;
  }
};

/**
 * Check if a batch of slots has any conflicts
 * @param {Array} slots - Array of slot objects to check
 * @param {String} [excludeTimetableId] - Optional timetable ID to exclude from conflict checking
 * @returns {Promise<Object>} - Result object with conflicts information
 */
const checkBatchConflicts = async (slots, excludeTimetableId = null) => {
  try {
    const allConflicts = [];
    let hasConflict = false;

    // Check each slot for conflicts
    for (const slot of slots) {
      const result = await checkSlotConflicts(slot, excludeTimetableId);
      
      if (result.hasConflict) {
        hasConflict = true;
        allConflicts.push({
          slot,
          conflicts: result.conflicts
        });
      }
    }

    return {
      hasConflict,
      conflicts: allConflicts,
      message: hasConflict 
        ? `Found conflicts in ${allConflicts.length} out of ${slots.length} slots` 
        : 'No conflicts found in any slots'
    };
  } catch (error) {
    console.error('Error checking batch conflicts:', error);
    throw error;
  }
};

module.exports = {
  checkSlotConflicts,
  checkBatchConflicts,
  timesOverlap,
  timeToMinutes
};
