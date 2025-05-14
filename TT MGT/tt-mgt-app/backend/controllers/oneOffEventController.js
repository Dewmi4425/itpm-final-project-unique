const OneOffEvent = require('../models/oneOffEventModel');
const Hall = require('../models/hallModel');
const Student = require('../models/studentModel');
const Staff = require('../models/staffModel');
const Timetable = require('../models/timetableModel');
const { checkSlotConflicts } = require('../utils/timetableConflictChecker');
const { createNotification } = require('./notificationController');

// Helper function to convert time string to minutes
const timeToMinutes = (timeStr) => {
  const [hours, minutes] = timeStr.split(':').map(Number);
  return hours * 60 + minutes;
};

// @desc    Suggest available time slots for a one-off event
// @route   POST /api/oneoff-events/suggest
// @access  Private/Admin
const suggestTimeSlots = async (req, res) => {
  try {
    console.log('Received request to suggest time slots:', req.body);

    const {
      studentGroup,
      duration,
      preferredDay,
      preferredTimeRange,
      eventDate
    } = req.body;

    // Validate inputs
    if (!studentGroup || !duration) {
      console.log('Missing required fields:', { studentGroup, duration });
      return res.status(400).json({
        success: false,
        message: 'Student group and duration are required'
      });
    }

    // Get student group details
    console.log(`Looking for students in group: ${studentGroup}`);
    const students = await Student.find({ groupCode: studentGroup });
    console.log(`Found ${students.length} students in group ${studentGroup}`);

    // If no students found, create a mock student for testing
    let academicYear, semester, specialization;

    if (students.length === 0) {
      console.log(`No students found in group ${studentGroup}. Using mock data for testing.`);
      // Extract details from the group code (e.g., Y1S1IT1)
      const match = studentGroup.match(/Y(\d)S(\d)([A-Z]{2})/);
      if (match) {
        academicYear = parseInt(match[1]);
        semester = parseInt(match[2]);
        specialization = match[3];
        console.log(`Extracted from group code: Year ${academicYear}, Semester ${semester}, Spec ${specialization}`);
      } else {
        // Default values if pattern doesn't match
        academicYear = 1;
        semester = 1;
        specialization = 'IT';
        console.log(`Using default values: Year ${academicYear}, Semester ${semester}, Spec ${specialization}`);
      }
    } else {
      // Extract academic details from the first student
      ({ academicYear, semester, specialization } = students[0]);
      console.log(`Using student data: Year ${academicYear}, Semester ${semester}, Spec ${specialization}`);
    }

    // Get all available halls
    const halls = await Hall.find({});

    // Get the timetable for this student group
    const timetable = await Timetable.findOne({
      'slots.studentGroup': studentGroup
    });

    // If no timetable found, we'll still continue but log a warning
    if (!timetable) {
      console.warn(`No timetable found for student group ${studentGroup}. Will proceed with all slots available.`);
      // We'll continue and just check for conflicts with other one-off events
    }

    // Convert duration from hours to minutes
    const durationMinutes = parseInt(duration);

    // Define time slots to check (9 AM to 5 PM in 30-minute increments)
    const timeSlots = [];
    const startHour = 9;
    const endHour = 17;

    // Filter days based on preferred day if specified
    let daysToCheck = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday'];
    if (preferredDay) {
      daysToCheck = [preferredDay.toLowerCase()];
    }

    // Generate all possible time slots
    for (const day of daysToCheck) {
      for (let hour = startHour; hour < endHour; hour++) {
        for (let minute = 0; minute < 60; minute += 30) {
          // Skip lunch hour (12-1 PM)
          if (hour === 12 && minute === 0) continue;

          const startTime = `${hour.toString().padStart(2, '0')}:${minute.toString().padStart(2, '0')}`;

          // Calculate end time
          let endHour = hour + Math.floor((minute + durationMinutes) / 60);
          let endMinute = (minute + durationMinutes) % 60;

          // Skip if end time is after 5 PM
          if (endHour > 17 || (endHour === 17 && endMinute > 0)) continue;

          const endTime = `${endHour.toString().padStart(2, '0')}:${endMinute.toString().padStart(2, '0')}`;

          // Apply preferred time range filter if specified
          if (preferredTimeRange) {
            const [prefStart, prefEnd] = preferredTimeRange.split('-');
            const prefStartHour = parseInt(prefStart.split(':')[0]);
            const prefEndHour = parseInt(prefEnd.split(':')[0]);

            if (hour < prefStartHour || hour > prefEndHour) continue;
          }

          timeSlots.push({
            day,
            startTime,
            endTime,
            duration: durationMinutes
          });
        }
      }
    }

    // Check each time slot for conflicts
    const availableSlots = [];
    console.log(`Generated ${timeSlots.length} possible time slots to check`);
    console.log(`Found ${halls.length} halls to check for availability`);

    // Check each time slot for conflicts with the student group's timetable
    console.log(`Checking ${timeSlots.length} time slots for conflicts with ${studentGroup}'s timetable`);

    // Get the timetable for this student group if it exists - use lean() for better performance
    let existingTimetable = null;
    try {
      // Force refresh from database to get the most up-to-date timetable
      existingTimetable = await Timetable.findOne({ 'slots.studentGroup': studentGroup }).lean();

      if (existingTimetable) {
        console.log(`Found existing timetable for ${studentGroup} with ${existingTimetable.slots.length} slots`);

        // Log the timetable slots for debugging
        console.log('Current timetable slots:');
        existingTimetable.slots.forEach(slot => {
          if (slot.studentGroup === studentGroup) {
            console.log(`- ${slot.day} ${slot.startTime}-${slot.endTime}: ${slot.courseCode || 'Unknown course'}`);
          }
        });
      } else {
        console.log(`No existing timetable found for ${studentGroup}, all slots will be available`);
      }
    } catch (error) {
      console.error(`Error finding timetable for ${studentGroup}:`, error);
    }

    // Process each potential time slot
    for (const slot of timeSlots) {
      for (const hall of halls) {
        let hasConflict = false;

        // If we have a timetable, check for conflicts directly with the timetable slots
        if (existingTimetable && existingTimetable.slots && existingTimetable.slots.length > 0) {
          // Check for conflicts with each slot in the timetable
          for (const timetableSlot of existingTimetable.slots) {
            // Only check slots for this student group
            if (timetableSlot.studentGroup === studentGroup) {
              // Check if day matches
              if (timetableSlot.day === slot.day) {
                // Convert times to minutes for easier comparison
                const slotStart = timeToMinutes(slot.startTime);
                const slotEnd = timeToMinutes(slot.endTime);
                const timetableStart = timeToMinutes(timetableSlot.startTime);
                const timetableEnd = timeToMinutes(timetableSlot.endTime);

                // Check for overlap: one range starts before the other ends
                if (slotStart < timetableEnd && slotEnd > timetableStart) {
                  hasConflict = true;
                  console.log(`Conflict found for ${slot.day} ${slot.startTime}-${slot.endTime} with existing class ${timetableSlot.courseCode || 'Unknown'} at ${timetableSlot.startTime}-${timetableSlot.endTime}`);
                  break; // No need to check other slots if we found a conflict
                }
              }
            }
          }
        } else {
          // If no timetable exists, also check using the conflict checker for other one-off events
          try {
            // Check for conflicts with existing timetable and one-off events
            const conflictResult = await checkSlotConflicts({
              day: slot.day,
              startTime: slot.startTime,
              endTime: slot.endTime,
              staffId: hall._id, // Use hall ID as a placeholder since staffId is required
              locationId: hall._id,
              studentGroup
            });

            hasConflict = conflictResult.hasConflict;

            if (hasConflict) {
              console.log(`Conflict found for ${slot.day} ${slot.startTime}-${slot.endTime} in ${hall.name}`);
            }
          } catch (error) {
            console.error(`Error checking conflicts for slot:`, error);
            // If there's an error checking conflicts, assume there is a conflict to be safe
            hasConflict = true;
          }
        }

        // If no conflict, add this slot to available slots
        if (!hasConflict) {
          availableSlots.push({
            ...slot,
            hall: {
              _id: hall._id,
              name: hall.name,
              type: hall.type,
              building: hall.building || 'Main',
              capacity: hall.capacity || 30
            }
          });
        }
      }
    }

    // If no available slots were found, add some fallback slots
    // This ensures the chatbot always has something to recommend
    if (availableSlots.length === 0) {
      console.log(`No available slots found for ${studentGroup}, adding fallback slots`);

      // Extract year, semester, and specialization from student group code
      const match = studentGroup.match(/Y(\d)S(\d)([A-Z]{2})/);
      const year = match ? parseInt(match[1]) : 1;
      const semester = match ? parseInt(match[2]) : 1;
      const spec = match ? match[3] : 'IT';

      // Generate different slots based on year, semester, and specialization
      const daysToAdd = ['monday', 'wednesday', 'friday'];
      const timesToAdd = [
        { start: '09:00', end: '10:00' },
        { start: '14:00', end: '15:00' }
      ];

      // Different halls based on specialization
      let hallPrefix = 'A';
      switch(spec) {
        case 'IT': hallPrefix = 'A'; break;
        case 'SE': hallPrefix = 'B'; break;
        case 'DS': hallPrefix = 'C'; break;
        default: hallPrefix = 'A';
      }

      // Add a note to these slots indicating they're fallback options
      for (const day of daysToAdd) {
        for (const time of timesToAdd) {
          const hallNumber = 100 + (daysToAdd.indexOf(day) * 100) + (timesToAdd.indexOf(time) * 10);
          const hallName = `${hallPrefix}${hallNumber}`;

          availableSlots.push({
            day,
            startTime: time.start,
            endTime: time.end,
            duration: durationMinutes,
            hall: {
              _id: halls[0]._id,
              name: hallName,
              type: halls[0].type,
              building: halls[0].building || 'Main',
              capacity: halls[0].capacity || 30
            },
            isFallback: true // Mark as fallback slot
          });
        }
      }

      console.log(`Added ${availableSlots.length} fallback slots for ${studentGroup}`);
    } else {
      console.log(`Found ${availableSlots.length} available slots for ${studentGroup}`);
    }

    // Sort available slots by day and time
    availableSlots.sort((a, b) => {
      const dayOrder = { monday: 1, tuesday: 2, wednesday: 3, thursday: 4, friday: 5 };
      if (dayOrder[a.day] !== dayOrder[b.day]) {
        return dayOrder[a.day] - dayOrder[b.day];
      }
      return a.startTime.localeCompare(b.startTime);
    });

    // Limit to 5 slots across different days
    const limitedSlots = [];
    const daysIncluded = new Set();

    // First pass: try to get one slot from each day
    for (const slot of availableSlots) {
      if (!daysIncluded.has(slot.day)) {
        limitedSlots.push(slot);
        daysIncluded.add(slot.day);

        // If we have slots from 5 different days, we're done
        if (limitedSlots.length >= 5) {
          break;
        }
      }
    }

    // Second pass: if we don't have 5 slots yet, add more slots from days we already have
    if (limitedSlots.length < 5) {
      for (const slot of availableSlots) {
        // Skip slots we've already included
        if (limitedSlots.includes(slot)) {
          continue;
        }

        // Add this slot
        limitedSlots.push(slot);

        // If we have 5 slots total, we're done
        if (limitedSlots.length >= 5) {
          break;
        }
      }
    }

    console.log(`Limited to ${limitedSlots.length} slots across ${daysIncluded.size} different days`);

    // Use the limited slots instead of all available slots
    const finalSlots = limitedSlots.length > 0 ? limitedSlots : availableSlots;

    // Group by day for easier display
    const groupedSlots = finalSlots.reduce((acc, slot) => {
      if (!acc[slot.day]) {
        acc[slot.day] = [];
      }
      acc[slot.day].push(slot);
      return acc;
    }, {});

    console.log(`Returning ${Object.keys(groupedSlots).length} days with available slots`);
    for (const day in groupedSlots) {
      console.log(`- ${day}: ${groupedSlots[day].length} slots`);
    }

    res.json({
      success: true,
      studentGroup,
      academicYear,
      semester,
      specialization,
      availableSlots: groupedSlots
    });

  } catch (error) {
    console.error('Error suggesting time slots:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Error suggesting time slots'
    });
  }
};

// @desc    Create a new one-off event
// @route   POST /api/oneoff-events/create
// @access  Private/Admin
const createOneOffEvent = async (req, res) => {
  try {
    const {
      title,
      description,
      eventType,
      studentGroup,
      date,
      startTime,
      endTime,
      duration,
      locationId,
      presenterName,
      presenterEmail,
      presenterOrganization,
      staffInChargeId
    } = req.body;

    // Validate required fields
    if (!title || !description || !eventType || !studentGroup || !date ||
        !startTime || !endTime || !duration || !locationId ||
        !presenterName || !staffInChargeId) {
      return res.status(400).json({
        success: false,
        message: 'Please provide all required fields'
      });
    }

    // Get student group details
    const students = await Student.find({ groupCode: studentGroup });
    if (students.length === 0) {
      return res.status(404).json({
        success: false,
        message: `Student group ${studentGroup} not found`
      });
    }

    // Extract academic details from the first student
    const { academicYear, semester, specialization } = students[0];

    // Check if the hall exists
    const hall = await Hall.findById(locationId);
    if (!hall) {
      return res.status(404).json({
        success: false,
        message: 'Hall not found'
      });
    }

    // Check if the staff exists
    const staff = await Staff.findById(staffInChargeId);
    if (!staff) {
      return res.status(404).json({
        success: false,
        message: 'Staff not found'
      });
    }

    // Convert date string to Date object
    const eventDate = new Date(date);

    // Get day of the week
    const days = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'];
    const dayOfWeek = days[eventDate.getDay()];

    // Check for conflicts
    const conflictResult = await checkSlotConflicts({
      day: dayOfWeek,
      startTime,
      endTime,
      staffId: staffInChargeId,
      locationId,
      studentGroup
    });

    if (conflictResult.hasConflict) {
      return res.status(409).json({
        success: false,
        message: 'There are conflicts with the selected time slot',
        conflicts: conflictResult.conflicts
      });
    }

    // Create the one-off event
    const oneOffEvent = await OneOffEvent.create({
      title,
      description,
      eventType,
      studentGroup,
      academicYear,
      semester,
      specialization,
      date: eventDate,
      startTime,
      endTime,
      duration: parseInt(duration),
      location: locationId,
      presenter: {
        name: presenterName,
        email: presenterEmail || '',
        organization: presenterOrganization || ''
      },
      staffInCharge: staffInChargeId,
      createdBy: req.user._id
    });

    // Create notifications for affected students and staff
    await createNotification({
      message: `New event: ${title} scheduled on ${new Date(date).toLocaleDateString()} at ${startTime}`,
      type: 'info',
      targetUsers: ['student'],
      relatedEntity: 'other',
      actionRequired: false,
      actionLink: '',
      createdBy: req.user._id
    });

    await createNotification({
      message: `You have been assigned as staff in charge for event: ${title} on ${new Date(date).toLocaleDateString()} at ${startTime}`,
      type: 'info',
      targetUsers: ['staff'],
      relatedEntity: 'other',
      actionRequired: true,
      actionLink: '/staff-timetable',
      createdBy: req.user._id
    });

    res.status(201).json({
      success: true,
      event: oneOffEvent
    });

  } catch (error) {
    console.error('Error creating one-off event:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Error creating one-off event'
    });
  }
};

// @desc    Get all one-off events
// @route   GET /api/oneoff-events
// @access  Private/Admin
const getOneOffEvents = async (req, res) => {
  try {
    const events = await OneOffEvent.find({})
      .populate('location', 'name type building')
      .populate('staffInCharge', 'name email')
      .populate('createdBy', 'firstName lastName');

    res.json({
      success: true,
      count: events.length,
      events
    });

  } catch (error) {
    console.error('Error getting one-off events:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Error getting one-off events'
    });
  }
};

module.exports = {
  suggestTimeSlots,
  createOneOffEvent,
  getOneOffEvents
};