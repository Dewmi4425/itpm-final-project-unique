/**
 * Timetable Conflict Controller
 * 
 * This controller provides endpoints to check for conflicts in timetable scheduling.
 */

const { checkSlotConflicts, checkBatchConflicts } = require('../utils/timetableConflictChecker');

/**
 * @desc    Check for conflicts with a single slot
 * @route   POST /api/timetables/check-conflict
 * @access  Private/Admin
 */
const checkConflict = async (req, res) => {
  try {
    const { day, startTime, endTime, staffId, locationId, studentGroup, excludeTimetableId } = req.body;
    
    // Validate required fields
    if (!day || !startTime || !endTime || !staffId || !locationId || !studentGroup) {
      return res.status(400).json({
        success: false,
        message: 'Missing required fields',
        requiredFields: ['day', 'startTime', 'endTime', 'staffId', 'locationId', 'studentGroup']
      });
    }
    
    // Check for conflicts
    const result = await checkSlotConflicts({
      day,
      startTime,
      endTime,
      staffId,
      locationId,
      studentGroup
    }, excludeTimetableId);
    
    return res.status(200).json({
      success: true,
      hasConflict: result.hasConflict,
      conflicts: result.conflicts,
      message: result.message
    });
  } catch (error) {
    console.error('Error checking for conflicts:', error);
    return res.status(500).json({
      success: false,
      message: 'Error checking for conflicts',
      error: error.message
    });
  }
};

/**
 * @desc    Check for conflicts with multiple slots
 * @route   POST /api/timetables/check-batch-conflicts
 * @access  Private/Admin
 */
const checkBatchConflict = async (req, res) => {
  try {
    const { slots, excludeTimetableId } = req.body;
    
    // Validate slots array
    if (!slots || !Array.isArray(slots) || slots.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Missing or invalid slots array',
        requiredFormat: {
          slots: [
            {
              day: 'monday',
              startTime: '09:00',
              endTime: '12:00',
              staffId: 'staffObjectId',
              locationId: 'hallObjectId',
              studentGroup: 'groupCode'
            }
          ]
        }
      });
    }
    
    // Check for conflicts
    const result = await checkBatchConflicts(slots, excludeTimetableId);
    
    return res.status(200).json({
      success: true,
      hasConflict: result.hasConflict,
      conflicts: result.conflicts,
      message: result.message
    });
  } catch (error) {
    console.error('Error checking for batch conflicts:', error);
    return res.status(500).json({
      success: false,
      message: 'Error checking for batch conflicts',
      error: error.message
    });
  }
};

/**
 * @desc    Resolve conflicts by suggesting alternative slots
 * @route   POST /api/timetables/resolve-conflicts
 * @access  Private/Admin
 */
const suggestAlternatives = async (req, res) => {
  try {
    const { day, startTime, endTime, staffId, locationId, studentGroup } = req.body;
    
    // Validate required fields
    if (!day || !startTime || !endTime || !staffId || !locationId || !studentGroup) {
      return res.status(400).json({
        success: false,
        message: 'Missing required fields',
        requiredFields: ['day', 'startTime', 'endTime', 'staffId', 'locationId', 'studentGroup']
      });
    }
    
    // First check if there's actually a conflict
    const conflictResult = await checkSlotConflicts({
      day,
      startTime,
      endTime,
      staffId,
      locationId,
      studentGroup
    });
    
    if (!conflictResult.hasConflict) {
      return res.status(200).json({
        success: true,
        message: 'No conflicts found with the provided slot',
        hasConflict: false,
        alternatives: []
      });
    }
    
    // If there are conflicts, suggest alternatives
    // This is a simplified implementation - in a real system, you would have more sophisticated logic
    const alternatives = [];
    
    // Try different days
    const days = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday'];
    for (const alternativeDay of days) {
      if (alternativeDay === day) continue; // Skip the original day
      
      const alternativeDayResult = await checkSlotConflicts({
        day: alternativeDay,
        startTime,
        endTime,
        staffId,
        locationId,
        studentGroup
      });
      
      if (!alternativeDayResult.hasConflict) {
        alternatives.push({
          type: 'day',
          day: alternativeDay,
          startTime,
          endTime,
          staffId,
          locationId,
          studentGroup
        });
      }
    }
    
    // Try different times (simplified - just shifting by 1 hour)
    const timeShifts = [
      { start: '09:00', end: '12:00' },
      { start: '13:00', end: '16:00' }
    ];
    
    for (const timeShift of timeShifts) {
      if (timeShift.start === startTime) continue; // Skip the original time
      
      const alternativeTimeResult = await checkSlotConflicts({
        day,
        startTime: timeShift.start,
        endTime: timeShift.end,
        staffId,
        locationId,
        studentGroup
      });
      
      if (!alternativeTimeResult.hasConflict) {
        alternatives.push({
          type: 'time',
          day,
          startTime: timeShift.start,
          endTime: timeShift.end,
          staffId,
          locationId,
          studentGroup
        });
      }
    }
    
    return res.status(200).json({
      success: true,
      message: `Found ${alternatives.length} alternative slots`,
      hasConflict: true,
      originalConflicts: conflictResult.conflicts,
      alternatives
    });
  } catch (error) {
    console.error('Error suggesting alternatives:', error);
    return res.status(500).json({
      success: false,
      message: 'Error suggesting alternatives',
      error: error.message
    });
  }
};

module.exports = {
  checkConflict,
  checkBatchConflict,
  suggestAlternatives
};
