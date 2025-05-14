const mongoose = require('mongoose');
const Course = require('../models/courseModuleModel');
const Hall = require('../models/hallModel');
const Staff = require('../models/staffModel');
const Student = require('../models/studentModel');

class AcademicTimetableService {
  constructor() {
    // Define time slots (8 AM to 5 PM, 1-hour slots)
    this.timeSlots = [
      { startTime: '08:00', endTime: '09:00' },
      { startTime: '09:00', endTime: '10:00' },
      { startTime: '10:00', endTime: '11:00' },
      { startTime: '11:00', endTime: '12:00' },
      { startTime: '13:00', endTime: '14:00' }, // Skip 12-1 for lunch
      { startTime: '14:00', endTime: '15:00' },
      { startTime: '15:00', endTime: '16:00' },
      { startTime: '16:00', endTime: '17:00' },
    ];

    // Define days of the week
    this.days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'];
  }

  /**
   * Generate a complete academic timetable
   * @returns {Promise<Object>} - Generated timetable
   */
  async generateTimetable() {
    try {
      console.log('Starting timetable generation...');

      // Fetch all required data
      const [courses, halls, staff, studentGroups] = await Promise.all([
        this.fetchAllCourses(),
        this.fetchAllHalls(),
        this.fetchAllStaff(),
        this.fetchAllStudentGroups()
      ]);

      console.log(`Fetched ${courses.length} courses, ${halls.length} halls, ${staff.length} staff, ${studentGroups.length} student groups`);

      // Initialize timetable
      const timetable = [];
      const unassignedCourses = [];
      let conflictsResolved = 0;

      // Track resource usage
      const resourceUsage = {
        staff: {}, // staffId -> { day, timeSlot }
        halls: {}, // hallId -> { day, timeSlot }
        studentGroups: {} // groupCode -> { day, timeSlot }
      };

      // Step 1: Prepare all sessions
      let allSessions = [];
      for (const course of courses) {
        const sessions = this.getCourseSessions(course);
        allSessions = [...allSessions, ...sessions];
      }

      // Step 2: Sort sessions by difficulty (more constraints first)
      allSessions.sort((a, b) => {
        // Prioritize sessions with more student groups
        const groupDiff = (b.studentGroups?.length || 0) - (a.studentGroups?.length || 0);
        if (groupDiff !== 0) return groupDiff;

        // Then prioritize labs over lectures (labs are harder to schedule)
        if (a.type === 'lab' && b.type !== 'lab') return -1;
        if (a.type !== 'lab' && b.type === 'lab') return 1;

        // Then prioritize longer sessions
        return (b.duration || 1) - (a.duration || 1);
      });

      console.log(`Sorted ${allSessions.length} sessions by scheduling difficulty`);

      // Step 3: Try to assign each session with multiple attempts
      const maxAttempts = 3; // Try up to 3 different approaches for each session

      for (const session of allSessions) {
        let assigned = false;

        // Attempt 1: Try to assign with original staff
        assigned = await this.assignSessionToTimetable(
          session,
          halls,
          staff,
          resourceUsage,
          timetable
        );

        if (!assigned && maxAttempts > 1) {
          // Attempt 2: Try with alternative staff
          const resolved = await this.resolveConflict(
            session,
            halls,
            staff,
            resourceUsage,
            timetable
          );

          if (resolved) {
            assigned = true;
            conflictsResolved++;
          }
        }

        if (!assigned && maxAttempts > 2) {
          // Attempt 3: Try with more flexible time slots
          const flexibleSession = { ...session };

          // Try to find any available staff for this specialization and type
          const suitableStaff = staff.filter(s =>
            s.specialization === session.specialization &&
            s.type === (session.type === 'lecture' ? 'lecturer' : 'lab-instructor')
          );

          if (suitableStaff.length > 0) {
            // Try each suitable staff member
            for (const altStaff of suitableStaff) {
              flexibleSession.staffId = altStaff._id;
              flexibleSession.staffName = altStaff.name;

              // Try with this staff member
              assigned = await this.assignSessionToTimetableFlexible(
                flexibleSession,
                halls,
                staff,
                resourceUsage,
                timetable
              );

              if (assigned) {
                conflictsResolved++;
                break;
              }
            }
          }
        }

        if (!assigned) {
          // If all attempts failed, add to unassigned courses
          unassignedCourses.push({
            courseCode: session.courseCode,
            courseName: session.courseName,
            type: session.type,
            reason: 'Could not find suitable time slot after multiple attempts'
          });
        }
      }

      // Step 4: Organize timetable by day for easier frontend display
      const organizedTimetable = {};

      // Initialize days
      for (const day of this.days) {
        organizedTimetable[day] = [];
      }

      // Add sessions to their respective days
      for (const session of timetable) {
        if (organizedTimetable[session.day]) {
          organizedTimetable[session.day].push(session);
        }
      }

      // Sort sessions within each day by start time
      for (const day of this.days) {
        organizedTimetable[day].sort((a, b) => {
          return this.timeToMinutes(a.startTime) - this.timeToMinutes(b.startTime);
        });
      }

      // Log statistics
      const totalSessions = timetable.length;
      const totalUnassigned = unassignedCourses.length;
      const successRate = Math.round((totalSessions / (totalSessions + totalUnassigned)) * 100);

      console.log(`Timetable generation complete:`);
      console.log(`- Total sessions scheduled: ${totalSessions}`);
      console.log(`- Total unassigned sessions: ${totalUnassigned}`);
      console.log(`- Success rate: ${successRate}%`);
      console.log(`- Conflicts resolved: ${conflictsResolved}`);

      // Check for any remaining conflicts
      const conflicts = this.checkTimetableForConflicts(organizedTimetable);
      if (conflicts.length > 0) {
        console.log(`WARNING: ${conflicts.length} conflicts remain in the timetable:`);
        conflicts.forEach((conflict, index) => {
          console.log(`${index + 1}. ${conflict.type} conflict: ${conflict.message}`);
        });
      } else {
        console.log('No conflicts detected in the final timetable.');
      }

      return {
        timetable: organizedTimetable,
        conflictsResolved,
        unassignedCourses,
        statistics: {
          totalSessions,
          totalUnassigned,
          successRate,
          remainingConflicts: conflicts.length
        }
      };
    } catch (error) {
      console.error('Error generating timetable:', error);
      throw error;
    }
  }

  /**
   * Fetch all courses from the database
   * @returns {Promise<Array>} - All courses
   */
  async fetchAllCourses() {
    return await Course.find()
      .populate('staff')
      .populate('labInstructor')
      .lean();
  }

  /**
   * Fetch all halls from the database
   * @returns {Promise<Array>} - All halls
   */
  async fetchAllHalls() {
    return await Hall.find().lean();
  }

  /**
   * Fetch all staff from the database
   * @returns {Promise<Array>} - All staff
   */
  async fetchAllStaff() {
    return await Staff.find().lean();
  }

  /**
   * Fetch all student groups from the database
   * @returns {Promise<Array>} - All student groups
   */
  async fetchAllStudentGroups() {
    const students = await Student.find().lean();

    // Group students by groupCode
    const groupMap = {};
    students.forEach(student => {
      if (student.groupCode) {
        if (!groupMap[student.groupCode]) {
          groupMap[student.groupCode] = {
            code: student.groupCode,
            count: 0,
            academicYear: student.academicYear,
            semester: student.semester,
            specialization: student.specialization
          };
        }
        groupMap[student.groupCode].count++;
      }
    });

    return Object.values(groupMap);
  }

  /**
   * Get all sessions for a course (lecture and lab)
   * @param {Object} course - Course object
   * @returns {Array} - Array of session objects
   */
  getCourseSessions(course) {
    const sessions = [];

    // Add lecture session if applicable
    if (!course.type || course.type === 'lecture' || course.type === 'both') {
      sessions.push({
        courseCode: course.code,
        courseName: course.name,
        type: 'lecture',
        duration: course.durationHours?.lectures || 1,
        staffId: course.staff?._id,
        staffName: course.staff?.name,
        studentGroups: course.studentGroups || [],
        specialization: course.specialization,
        year: course.year,
        semester: course.semester
      });
    }

    // Add lab session if applicable
    if (course.type === 'lab' || course.type === 'both') {
      sessions.push({
        courseCode: course.code,
        courseName: course.name,
        type: 'lab',
        duration: course.durationHours?.lab || 2,
        staffId: course.labInstructor?._id || course.staff?._id,
        staffName: course.labInstructor?.name || course.staff?.name,
        studentGroups: course.studentGroups || [],
        specialization: course.specialization,
        year: course.year,
        semester: course.semester
      });
    }

    return sessions;
  }

  /**
   * Assign a session to the timetable
   * @param {Object} session - Session to assign
   * @param {Array} halls - Available halls
   * @param {Array} staff - Available staff
   * @param {Object} resourceUsage - Current resource usage
   * @param {Array} timetable - Current timetable
   * @returns {Boolean} - Whether assignment was successful
   */
  async assignSessionToTimetable(session, halls, staff, resourceUsage, timetable) {
    // Find suitable halls for this session
    const suitableHalls = halls.filter(hall => {
      // Match hall type with session type
      if (session.type === 'lecture' && hall.type !== 'lecture') return false;
      if (session.type === 'lab' && hall.type !== 'lab') return false;

      // Check capacity (assuming 4 students per group)
      const estimatedStudentCount = session.studentGroups.length * 4;
      if (estimatedStudentCount > hall.capacity) return false;

      return true;
    });

    if (suitableHalls.length === 0) {
      console.log(`No suitable halls found for ${session.courseCode} (${session.type})`);
      return false;
    }

    // Find the assigned staff member
    const assignedStaff = staff.find(s => s._id?.toString() === session.staffId?.toString());

    if (!assignedStaff) {
      console.log(`No assigned staff found for ${session.courseCode} (${session.type})`);

      // Try to find a suitable staff member based on specialization and type
      const suitableStaff = staff.filter(s =>
        s.specialization === session.specialization &&
        s.type === (session.type === 'lecture' ? 'lecturer' : 'lab-instructor')
      );

      if (suitableStaff.length > 0) {
        // Use the first suitable staff member
        console.log(`Found suitable staff for ${session.courseCode} (${session.type}): ${suitableStaff[0].name}`);
        session.staffId = suitableStaff[0]._id;
        session.staffName = suitableStaff[0].name;
        return this.assignSessionToTimetable(session, halls, staff, resourceUsage, timetable);
      }

      return false;
    }

    // Try each day and time slot
    for (const day of this.days) {
      for (let i = 0; i < this.timeSlots.length; i++) {
        // Skip if not enough consecutive slots for the session duration
        if (i + session.duration > this.timeSlots.length) continue;

        // Check if this slot works for all resources
        let slotWorks = true;

        // Create time slot range
        const startTime = this.timeSlots[i].startTime;
        const endTime = this.timeSlots[i + session.duration - 1].endTime;

        // Check staff availability
        if (!this.isStaffAvailable(assignedStaff, day, startTime, endTime, resourceUsage)) {
          slotWorks = false;
          continue;
        }

        // Check hall availability
        let selectedHall = null;
        for (const hall of suitableHalls) {
          if (this.isHallAvailable(hall, day, startTime, endTime, resourceUsage)) {
            selectedHall = hall;
            break;
          }
        }

        if (!selectedHall) {
          slotWorks = false;
          continue;
        }

        // Check student group availability
        for (const groupCode of session.studentGroups) {
          if (!this.isStudentGroupAvailable(groupCode, day, startTime, endTime, resourceUsage)) {
            slotWorks = false;
            break;
          }
        }

        if (!slotWorks) continue;

        // If we get here, the slot works for all resources

        // Update resource usage
        this.updateResourceUsage(
          resourceUsage,
          assignedStaff._id.toString(),
          selectedHall._id.toString(),
          session.studentGroups,
          day,
          startTime,
          endTime
        );

        // Add to timetable
        timetable.push({
          courseCode: session.courseCode,
          courseName: session.courseName,
          type: session.type,
          staffId: assignedStaff.staffId || assignedStaff._id.toString(),
          staffName: assignedStaff.name,
          studentGroups: session.studentGroups,
          hall: selectedHall.name,
          hallId: selectedHall._id.toString(),
          day,
          startTime,
          endTime,
          duration: session.duration
        });

        return true;
      }
    }

    return false;
  }

  /**
   * Check if a staff member is available at a given time
   * @param {Object} staff - Staff member
   * @param {String} day - Day of the week
   * @param {String} startTime - Start time
   * @param {String} endTime - End time
   * @param {Object} resourceUsage - Current resource usage
   * @returns {Boolean} - Whether staff is available
   */
  isStaffAvailable(staff, day, startTime, endTime, resourceUsage) {
    // Check if staff is already booked
    const staffId = staff._id.toString();
    if (!resourceUsage.staff[staffId]) {
      resourceUsage.staff[staffId] = [];
    }

    // Check for overlapping bookings
    for (const booking of resourceUsage.staff[staffId]) {
      if (booking.day === day && this.timesOverlap(booking.startTime, booking.endTime, startTime, endTime)) {
        return false;
      }
    }

    // Check staff availability from their schedule
    if (staff.availability) {
      // Check if the staff has the day property in their availability
      if (staff.availability[day.toLowerCase()]) {
        // Get the availability for this day
        const dayAvailability = staff.availability[day.toLowerCase()];

        // If there are no time slots for this day, staff is not available
        if (!dayAvailability || dayAvailability.length === 0) {
          return false;
        }

        // Check if the time slot is within staff's available hours
        let isAvailable = false;
        for (const slot of dayAvailability) {
          if (this.timeIsWithin(startTime, slot.start, slot.end) &&
              this.timeIsWithin(endTime, slot.start, slot.end)) {
            isAvailable = true;
            break;
          }
        }

        if (!isAvailable) {
          return false;
        }
      } else {
        // If the day is not in the availability, check the old format
        if (Array.isArray(staff.availability)) {
          // Convert day to lowercase for matching with staff availability
          const dayLower = day.toLowerCase();

          // Find availability for this day
          const dayAvailability = staff.availability.find(a =>
            a.day.toLowerCase() === dayLower ||
            a.day.toLowerCase() === day.slice(0, 3).toLowerCase()
          );

          if (!dayAvailability || !dayAvailability.hours || dayAvailability.hours.length === 0) {
            return false;
          }

          // Check if the time slot is within staff's available hours
          let isAvailable = false;
          for (const hour of dayAvailability.hours) {
            if (this.timeIsWithin(startTime, hour.from, hour.to) &&
                this.timeIsWithin(endTime, hour.from, hour.to)) {
              isAvailable = true;
              break;
            }
          }

          if (!isAvailable) {
            return false;
          }
        } else {
          // If neither format is available, assume staff is not available
          return false;
        }
      }
    }

    return true;
  }

  /**
   * Check if a hall is available at a given time
   * @param {Object} hall - Hall
   * @param {String} day - Day of the week
   * @param {String} startTime - Start time
   * @param {String} endTime - End time
   * @param {Object} resourceUsage - Current resource usage
   * @returns {Boolean} - Whether hall is available
   */
  isHallAvailable(hall, day, startTime, endTime, resourceUsage) {
    // Check if hall is already booked
    const hallId = hall._id.toString();
    if (!resourceUsage.halls[hallId]) {
      resourceUsage.halls[hallId] = [];
    }

    // Check for overlapping bookings
    for (const booking of resourceUsage.halls[hallId]) {
      if (booking.day === day && this.timesOverlap(booking.startTime, booking.endTime, startTime, endTime)) {
        return false;
      }
    }

    return true;
  }

  /**
   * Check if a student group is available at a given time
   * @param {String} groupCode - Student group code
   * @param {String} day - Day of the week
   * @param {String} startTime - Start time
   * @param {String} endTime - End time
   * @param {Object} resourceUsage - Current resource usage
   * @returns {Boolean} - Whether student group is available
   */
  isStudentGroupAvailable(groupCode, day, startTime, endTime, resourceUsage) {
    // Check if student group is already booked
    if (!resourceUsage.studentGroups[groupCode]) {
      resourceUsage.studentGroups[groupCode] = [];
    }

    // Check for overlapping bookings
    for (const booking of resourceUsage.studentGroups[groupCode]) {
      if (booking.day === day && this.timesOverlap(booking.startTime, booking.endTime, startTime, endTime)) {
        return false;
      }
    }

    return true;
  }

  /**
   * Update resource usage after assigning a session
   * @param {Object} resourceUsage - Current resource usage
   * @param {String} staffId - Staff ID
   * @param {String} hallId - Hall ID
   * @param {Array} studentGroups - Student group codes
   * @param {String} day - Day of the week
   * @param {String} startTime - Start time
   * @param {String} endTime - End time
   */
  updateResourceUsage(resourceUsage, staffId, hallId, studentGroups, day, startTime, endTime) {
    // Update staff usage
    if (!resourceUsage.staff[staffId]) {
      resourceUsage.staff[staffId] = [];
    }
    resourceUsage.staff[staffId].push({ day, startTime, endTime });

    // Update hall usage
    if (!resourceUsage.halls[hallId]) {
      resourceUsage.halls[hallId] = [];
    }
    resourceUsage.halls[hallId].push({ day, startTime, endTime });

    // Update student group usage
    for (const groupCode of studentGroups) {
      if (!resourceUsage.studentGroups[groupCode]) {
        resourceUsage.studentGroups[groupCode] = [];
      }
      resourceUsage.studentGroups[groupCode].push({ day, startTime, endTime });
    }
  }

  /**
   * Resolve a conflict by trying to reschedule existing sessions
   * @param {Object} session - Session to assign
   * @param {Array} halls - Available halls
   * @param {Array} staff - Available staff
   * @param {Object} resourceUsage - Current resource usage
   * @param {Array} timetable - Current timetable
   * @returns {Boolean} - Whether conflict was resolved
   */
  async resolveConflict(session, halls, staff, resourceUsage, timetable) {
    // This is a simplified conflict resolution strategy
    // In a real implementation, you might want to use more sophisticated approaches

    // Try to find an alternative staff member with the same specialization
    if (session.staffId) {
      const originalStaff = staff.find(s => s._id.toString() === session.staffId.toString());
      if (originalStaff) {
        const alternativeStaff = staff.filter(s =>
          s._id.toString() !== session.staffId.toString() &&
          s.specialization === originalStaff.specialization &&
          s.type === (session.type === 'lecture' ? 'lecturer' : 'lab-instructor')
        );

        for (const altStaff of alternativeStaff) {
          // Create a modified session with the alternative staff
          const modifiedSession = { ...session, staffId: altStaff._id, staffName: altStaff.name };

          // Try to assign the modified session
          const assigned = await this.assignSessionToTimetable(
            modifiedSession,
            halls,
            staff,
            resourceUsage,
            timetable
          );

          if (assigned) {
            return true;
          }
        }
      }
    }

    // If we couldn't find an alternative staff, try one more time with the original session
    // This might work if other sessions have been rescheduled in the meantime
    return await this.assignSessionToTimetable(
      session,
      halls,
      staff,
      resourceUsage,
      timetable
    );
  }

  /**
   * Assign a session to the timetable with more flexibility
   * This method tries harder to find a slot by considering more options
   * @param {Object} session - Session to assign
   * @param {Array} halls - Available halls
   * @param {Array} staff - Available staff
   * @param {Object} resourceUsage - Current resource usage
   * @param {Array} timetable - Current timetable
   * @returns {Boolean} - Whether assignment was successful
   */
  async assignSessionToTimetableFlexible(session, halls, staff, resourceUsage, timetable) {
    // Find suitable halls for this session
    const suitableHalls = halls.filter(hall => {
      // Match hall type with session type
      if (session.type === 'lecture' && hall.type !== 'lecture') return false;
      if (session.type === 'lab' && hall.type !== 'lab') return false;

      // Check capacity (assuming 4 students per group)
      const estimatedStudentCount = session.studentGroups.length * 4;
      if (estimatedStudentCount > hall.capacity) return false;

      return true;
    });

    if (suitableHalls.length === 0) {
      console.log(`No suitable halls found for ${session.courseCode} (${session.type})`);
      return false;
    }

    // Find the assigned staff member
    const assignedStaff = staff.find(s => s._id?.toString() === session.staffId?.toString());

    if (!assignedStaff) {
      console.log(`No assigned staff found for ${session.courseCode} (${session.type})`);
      return false;
    }

    // Try each day and time slot with more flexibility
    // We'll try different combinations of days and time slots

    // Shuffle days to avoid bias towards early days
    const shuffledDays = [...this.days].sort(() => Math.random() - 0.5);

    for (const day of shuffledDays) {
      // Try different starting times
      for (let i = 0; i < this.timeSlots.length; i++) {
        // Skip if not enough consecutive slots for the session duration
        if (i + session.duration > this.timeSlots.length) continue;

        // Create time slot range
        const startTime = this.timeSlots[i].startTime;
        const endTime = this.timeSlots[i + session.duration - 1].endTime;

        // Check staff availability
        if (!this.isStaffAvailable(assignedStaff, day, startTime, endTime, resourceUsage)) {
          continue;
        }

        // Try each suitable hall
        for (const hall of suitableHalls) {
          if (!this.isHallAvailable(hall, day, startTime, endTime, resourceUsage)) {
            continue;
          }

          // Check student group availability
          let allGroupsAvailable = true;
          for (const groupCode of session.studentGroups) {
            if (!this.isStudentGroupAvailable(groupCode, day, startTime, endTime, resourceUsage)) {
              allGroupsAvailable = false;
              break;
            }
          }

          if (!allGroupsAvailable) continue;

          // If we get here, we found a valid slot

          // Update resource usage
          this.updateResourceUsage(
            resourceUsage,
            assignedStaff._id.toString(),
            hall._id.toString(),
            session.studentGroups,
            day,
            startTime,
            endTime
          );

          // Add to timetable
          timetable.push({
            courseCode: session.courseCode,
            courseName: session.courseName,
            type: session.type,
            staffId: assignedStaff.staffId || assignedStaff._id.toString(),
            staffName: assignedStaff.name,
            studentGroups: session.studentGroups,
            hall: hall.name,
            hallId: hall._id.toString(),
            day,
            startTime,
            endTime,
            duration: session.duration
          });

          return true;
        }
      }
    }

    return false;
  }

  /**
   * Check if two time ranges overlap
   * @param {String} start1 - Start time 1
   * @param {String} end1 - End time 1
   * @param {String} start2 - Start time 2
   * @param {String} end2 - End time 2
   * @returns {Boolean} - Whether the time ranges overlap
   */
  timesOverlap(start1, end1, start2, end2) {
    // Convert times to minutes for easier comparison
    const s1 = this.timeToMinutes(start1);
    const e1 = this.timeToMinutes(end1);
    const s2 = this.timeToMinutes(start2);
    const e2 = this.timeToMinutes(end2);

    // Check for overlap
    return (s1 < e2 && e1 > s2);
  }

  /**
   * Check if a time is within a range
   * @param {String} time - Time to check
   * @param {String} start - Start of range
   * @param {String} end - End of range
   * @returns {Boolean} - Whether the time is within the range
   */
  timeIsWithin(time, start, end) {
    const t = this.timeToMinutes(time);
    const s = this.timeToMinutes(start);
    const e = this.timeToMinutes(end);

    return (t >= s && t <= e);
  }

  /**
   * Convert a time string to minutes
   * @param {String} time - Time string (HH:MM)
   * @returns {Number} - Minutes
   */
  timeToMinutes(time) {
    if (!time) return 0;

    const [hours, minutes] = time.split(':').map(Number);
    return hours * 60 + minutes;
  }

  /**
   * Get the current timetable
   * @returns {Promise<Object>} - Current timetable
   */
  async getTimetable() {
    try {
      // For now, we'll just generate a new timetable each time
      // In a production environment, you might want to store the timetable in the database
      // and retrieve it from there instead of generating it each time
      return await this.generateTimetable();
    } catch (error) {
      console.error('Error getting timetable:', error);
      throw error;
    }
  }

  /**
   * Check the timetable for any remaining conflicts
   * @param {Object} timetable - Organized timetable by day
   * @returns {Array} - Array of conflict objects
   */
  checkTimetableForConflicts(timetable) {
    const conflicts = [];

    // For each day
    for (const day in timetable) {
      const sessions = timetable[day];

      // Check each pair of sessions for conflicts
      for (let i = 0; i < sessions.length; i++) {
        const session1 = sessions[i];
        const start1 = this.timeToMinutes(session1.startTime);
        const end1 = this.timeToMinutes(session1.endTime);

        for (let j = i + 1; j < sessions.length; j++) {
          const session2 = sessions[j];
          const start2 = this.timeToMinutes(session2.startTime);
          const end2 = this.timeToMinutes(session2.endTime);

          // Check if times overlap
          if (!(end1 <= start2 || end2 <= start1)) {
            // Times overlap, check for resource conflicts

            // Check for hall conflicts
            if (session1.hallId === session2.hallId) {
              conflicts.push({
                type: 'hall',
                message: `Hall conflict: ${session1.courseCode} (${session1.type}) and ${session2.courseCode} (${session2.type}) are scheduled in the same hall (${session1.hall}) at overlapping times on ${day}`,
                session1,
                session2
              });
            }

            // Check for staff conflicts
            if (session1.staffId === session2.staffId) {
              conflicts.push({
                type: 'staff',
                message: `Staff conflict: ${session1.courseCode} (${session1.type}) and ${session2.courseCode} (${session2.type}) are scheduled with the same staff (${session1.staffName}) at overlapping times on ${day}`,
                session1,
                session2
              });
            }

            // Check for student group conflicts
            const groupsOverlap = session1.studentGroups.some(g1 =>
              session2.studentGroups.includes(g1)
            );

            if (groupsOverlap) {
              const overlappingGroups = session1.studentGroups.filter(g1 =>
                session2.studentGroups.includes(g1)
              );

              conflicts.push({
                type: 'studentGroup',
                message: `Student group conflict: ${session1.courseCode} (${session1.type}) and ${session2.courseCode} (${session2.type}) are scheduled for the same student groups (${overlappingGroups.join(', ')}) at overlapping times on ${day}`,
                session1,
                session2,
                overlappingGroups
              });
            }
          }
        }
      }
    }

    return conflicts;
  }
}

module.exports = new AcademicTimetableService();
