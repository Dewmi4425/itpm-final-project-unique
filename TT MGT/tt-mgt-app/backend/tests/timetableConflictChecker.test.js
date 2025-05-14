/**
 * Test file for timetableConflictChecker utility
 * 
 * This file demonstrates how to use the conflict checker in different scenarios.
 */

const { checkSlotConflicts, checkBatchConflicts } = require('../utils/timetableConflictChecker');

/**
 * Example usage of the conflict checker in a route handler
 */
async function exampleRouteHandler(req, res) {
  try {
    const { day, startTime, endTime, staffId, locationId, studentGroup } = req.body;
    
    // Check for conflicts
    const result = await checkSlotConflicts({
      day,
      startTime,
      endTime,
      staffId,
      locationId,
      studentGroup
    });
    
    if (result.hasConflict) {
      return res.status(409).json({
        success: false,
        message: 'Scheduling conflict detected',
        conflicts: result.conflicts
      });
    }
    
    // No conflicts, proceed with creating the slot
    // ... your code to create the slot ...
    
    return res.status(201).json({
      success: true,
      message: 'Slot created successfully'
    });
  } catch (error) {
    console.error('Error in route handler:', error);
    return res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
}

/**
 * Example of integrating conflict checking into the timetable generation process
 */
async function exampleTimetableGeneration() {
  try {
    // Example slots to be added to a timetable
    const newSlots = [
      {
        day: 'monday',
        startTime: '09:00',
        endTime: '12:00',
        staffId: '60d5ec9af682fbd12a0f9a1b', // Example ObjectId
        locationId: '60d5ec9af682fbd12a0f9a2c', // Example ObjectId
        studentGroup: 'IT2023A',
        courseCode: 'IT1010',
        courseName: 'Introduction to Programming',
        sessionType: 'lecture'
      },
      {
        day: 'tuesday',
        startTime: '13:00',
        endTime: '15:00',
        staffId: '60d5ec9af682fbd12a0f9a3d', // Example ObjectId
        locationId: '60d5ec9af682fbd12a0f9a4e', // Example ObjectId
        studentGroup: 'IT2023A',
        courseCode: 'IT1020',
        courseName: 'Web Development',
        sessionType: 'lab'
      }
    ];
    
    // Check for conflicts in all slots
    const result = await checkBatchConflicts(newSlots);
    
    if (result.hasConflict) {
      console.error('Conflicts detected in timetable generation:');
      console.error(result.message);
      
      // Log detailed conflict information
      result.conflicts.forEach((conflictItem, index) => {
        console.error(`Conflict ${index + 1}:`);
        console.error(`- Slot: ${conflictItem.slot.day} ${conflictItem.slot.startTime}-${conflictItem.slot.endTime}`);
        console.error(`- Course: ${conflictItem.slot.courseCode} (${conflictItem.slot.sessionType})`);
        console.error('- Conflicts with:');
        
        conflictItem.conflicts.forEach((conflict, i) => {
          console.error(`  ${i + 1}. ${conflict.courseCode} (${conflict.sessionType})`);
          console.error(`     Time: ${conflict.day} ${conflict.time}`);
          
          if (conflict.staffConflict) {
            console.error(`     Staff conflict: ${conflict.staffName}`);
          }
          
          if (conflict.locationConflict) {
            console.error(`     Location conflict: ${conflict.locationName}`);
          }
          
          if (conflict.studentGroupConflict) {
            console.error(`     Student group conflict: ${conflict.studentGroup}`);
          }
        });
      });
      
      // Handle conflicts (e.g., try alternative slots, report to user, etc.)
      return {
        success: false,
        message: 'Timetable generation failed due to conflicts',
        conflicts: result.conflicts
      };
    }
    
    // No conflicts, proceed with creating the timetable
    console.log('No conflicts detected, proceeding with timetable creation');
    
    // ... your code to create the timetable with the slots ...
    
    return {
      success: true,
      message: 'Timetable generated successfully'
    };
  } catch (error) {
    console.error('Error in timetable generation:', error);
    return {
      success: false,
      message: 'Error in timetable generation',
      error: error.message
    };
  }
}

// Export examples for documentation purposes
module.exports = {
  exampleRouteHandler,
  exampleTimetableGeneration
};
