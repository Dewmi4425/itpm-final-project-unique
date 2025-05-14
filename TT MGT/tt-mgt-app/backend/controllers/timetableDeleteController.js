const mongoose = require('mongoose');
const Timetable = require('../models/timetableModel');

// @desc    Delete all timetables
// @route   POST /api/timetable-operations/delete-all
// @access  Private/Admin
exports.deleteAllTimetables = async (req, res) => {
  try {
    console.log('Attempting to delete all timetables');
    
    // Delete all timetables
    const result = await Timetable.deleteMany({});
    
    console.log(`Deleted ${result.deletedCount} timetables`);

    return res.status(200).json({
      success: true,
      message: `Successfully deleted ${result.deletedCount} timetables`
    });
  } catch (error) {
    console.error('Error deleting all timetables:', error);
    res.status(500).json({
      success: false,
      message: 'Error deleting all timetables',
      error: error.message
    });
  }
};
