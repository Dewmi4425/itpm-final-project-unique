const Timetable = require('../models/timetableModel');
const timetableService = require('../services/timetableService');
// Removed import of testTimetableGeneration to prevent automatic execution
const mongoose = require('mongoose');
const fs = require('fs');
const path = require('path');
const Hall = require('../models/hallModel');
const Staff = require('../models/staffModel');
const Student = require('../models/studentModel');
const CourseModule = require('../models/courseModuleModel');
const { exportTimetableToCSV, exportTimetableToHTML, exportTimetableToPDF } = require('../utils/timetableExport');
const { MongoClient } = require('mongodb');

// @desc    Delete a timetable
// @route   DELETE /api/timetables/:id
// @access  Private/Admin
exports.deleteTimetable = async (req, res) => {
  try {
    const { id } = req.params;

    console.log(`Attempting to delete timetable with ID: ${id}`);

    // Validate ID
    if (!mongoose.Types.ObjectId.isValid(id)) {
      console.log(`Invalid timetable ID: ${id}`);
      return res.status(400).json({
        success: false,
        message: 'Invalid timetable ID'
      });
    }

    const timetable = await Timetable.findById(id);

    if (!timetable) {
      console.log(`Timetable not found with ID: ${id}`);
      return res.status(404).json({
        success: false,
        message: 'Timetable not found'
      });
    }

    console.log(`Found timetable: ${timetable.name}, deleting...`);
    await Timetable.deleteOne({ _id: id });
    console.log(`Successfully deleted timetable with ID: ${id}`);

    return res.status(200).json({
      success: true,
      message: 'Timetable deleted successfully'
    });
  } catch (error) {
    console.error('Error deleting timetable:', error);
    res.status(500).json({
      success: false,
      message: 'Error deleting timetable',
      error: error.message
    });
  }
};

// @desc    Delete all timetables
// @route   POST /api/timetables/delete-all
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

// Generate timetables
exports.generateTimetables = async (req, res) => {
  try {
    const { academicYear, semester } = req.body;

    // Use a direct MongoDB connection
    const mongoose = require('mongoose');

    // Ensure MongoDB connection is established
    try {
      // Close any existing connection
      if (mongoose.connection.readyState !== 0) {
        await mongoose.connection.close();
        console.log('Closed existing MongoDB connection');
      }

      // Connect directly
      await mongoose.connect('mongodb://localhost:27017/tt-mgt-db', {
        serverSelectionTimeoutMS: 30000,
        socketTimeoutMS: 75000,
        connectTimeoutMS: 30000,
        family: 4, // Use IPv4, skip trying IPv6
      });
      console.log('MongoDB connected directly in timetableController');
    } catch (err) {
      console.error('Error connecting to MongoDB in timetableController:', err);
      return res.status(500).json({
        success: false,
        message: 'Could not establish MongoDB connection',
        error: err.message
      });
    }

    // Double-check MongoDB connection is established
    if (mongoose.connection.readyState !== 1) {
      console.log('MongoDB connection still not established after reconnection attempt');
      return res.status(500).json({
        success: false,
        message: 'Could not establish MongoDB connection after reconnection attempt',
      });
    }

    // Wait a moment to ensure connection is fully ready
    await new Promise(resolve => setTimeout(resolve, 2000));

    // Validate input
    if (!academicYear || !semester) {
      return res.status(400).json({
        success: false,
        message: 'Academic year and semester are required'
      });
    }

    // Check if academic year is valid
    if (![1, 2, 3, 4].includes(Number(academicYear))) {
      return res.status(400).json({
        success: false,
        message: 'Academic year must be between 1 and 4'
      });
    }

    // Check if semester is valid
    if (![1, 2].includes(Number(semester))) {
      return res.status(400).json({
        success: false,
        message: 'Semester must be 1 or 2'
      });
    }

    // Check if there are student groups in the database
    const studentGroups = await Student.aggregate([
      {
        $match: {
          academicYear: Number(academicYear),
          semester: Number(semester),
          groupCode: { $ne: null }
        }
      },
      {
        $group: {
          _id: '$groupCode',
          count: { $sum: 1 }
        }
      }
    ]);

    if (studentGroups.length === 0) {
      return res.status(400).json({
        success: false,
        message: `No student groups found for Year ${academicYear}, Semester ${semester}. Please add students and create groups first.`
      });
    }

    // Check if there are course modules in the database
    const courseModules = await CourseModule.find({
      year: Number(academicYear),
      semester: Number(semester)
    });

    if (courseModules.length === 0) {
      return res.status(400).json({
        success: false,
        message: `No course modules found for Year ${academicYear}, Semester ${semester}. Please add course modules first.`
      });
    }

    // Check if there are halls in the database
    const halls = await Hall.find();

    if (halls.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'No halls found in the database. Please add halls first.'
      });
    }

    // Check if there are staff members in the database
    const staff = await Staff.find();

    if (staff.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'No staff members found in the database. Please add staff members first.'
      });
    }

    console.log(`Starting timetable generation for Year ${academicYear}, Semester ${semester}...`);

    // Log the request
    console.log('Request body:', req.body);
    console.log('Academic Year:', academicYear);
    console.log('Semester:', semester);

    // Generate timetables
    const result = await timetableService.generateTimetables(Number(academicYear), Number(semester));

    console.log('Generation result:', result);

    if (!result.success) {
      return res.status(500).json({
        success: false,
        message: 'Error generating timetables',
        error: result.error
      });
    }

    return res.status(200).json({
      success: true,
      message: `Successfully generated ${result.count} timetables (${result.timetablesWithSlots} with scheduled sessions)`,
      count: result.count,
      timetablesWithSlots: result.timetablesWithSlots
    });
  } catch (error) {
    console.error('Error in timetable controller:', error);
    res.status(500).json({
      success: false,
      message: 'Error in timetable controller',
      error: error.message
    });
  }
};

// Get all timetables
exports.getAllTimetables = async (req, res) => {
  try {
    const timetables = await Timetable.find();

    res.status(200).json({
      success: true,
      count: timetables.length,
      data: timetables
    });
  } catch (error) {
    console.error('Error fetching timetables:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch timetables',
      error: error.message
    });
  }
};

// Get timetable by ID
exports.getTimetableById = async (req, res) => {
  try {
    const { id } = req.params;

    // Validate ID
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid timetable ID'
      });
    }

    const timetable = await Timetable.findById(id);

    if (!timetable) {
      return res.status(404).json({
        success: false,
        message: 'Timetable not found'
      });
    }

    // Add lunch time slot for each day that has sessions
    const days = [...new Set(timetable.slots.map(slot => slot.day))];

    // Check if lunch slots already exist
    const lunchSlots = timetable.slots.filter(slot => slot.sessionType === 'lunch');

    // Only add lunch slots if they don't already exist
    if (lunchSlots.length === 0) {
      for (const day of days) {
        // Add lunch time slot (12:00 - 13:00)
        timetable.slots.push({
          day,
          startTime: '12:00',
          endTime: '13:00',
          courseCode: 'LUNCH',
          courseName: 'Lunch Break',
          sessionType: 'lunch',
          staffName: 'N/A',
          locationName: 'Cafeteria',
          studentGroup: timetable.studentGroup
        });
      }
    }

    res.status(200).json({
      success: true,
      data: timetable
    });
  } catch (error) {
    console.error('Error fetching timetable:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch timetable',
      error: error.message
    });
  }
};

// Get timetable by student group
exports.getTimetableByStudentGroup = async (req, res) => {
  try {
    const { studentGroup } = req.params;

    const timetable = await Timetable.findOne({ studentGroup });

    if (!timetable) {
      return res.status(404).json({
        success: false,
        message: `Timetable for student group ${studentGroup} not found`
      });
    }

    res.status(200).json({
      success: true,
      data: timetable
    });
  } catch (error) {
    console.error('Error fetching timetable:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch timetable',
      error: error.message
    });
  }
};

// Get timetable by staff
exports.getTimetableByStaff = async (req, res) => {
  try {
    const { staffId } = req.params;

    // Find all timetables that have slots with this staff
    const timetables = await Timetable.find({
      'slots.staff': staffId
    });

    // Extract only the slots for this staff
    const staffSlots = [];

    timetables.forEach(timetable => {
      timetable.slots.forEach(slot => {
        if (slot.staff.toString() === staffId) {
          staffSlots.push({
            ...slot.toObject(),
            studentGroup: timetable.studentGroup
          });
        }
      });
    });

    if (staffSlots.length === 0) {
      return res.status(404).json({
        success: false,
        message: `No timetable slots found for staff ${staffId}`
      });
    }

    res.status(200).json({
      success: true,
      count: staffSlots.length,
      data: staffSlots
    });
  } catch (error) {
    console.error('Error fetching staff timetable:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch staff timetable',
      error: error.message
    });
  }
};

// Get timetable by location
exports.getTimetableByLocation = async (req, res) => {
  try {
    const { locationId } = req.params;

    // Find all timetables that have slots with this location
    const timetables = await Timetable.find({
      'slots.location': locationId
    });

    // Extract only the slots for this location
    const locationSlots = [];

    timetables.forEach(timetable => {
      timetable.slots.forEach(slot => {
        if (slot.location.toString() === locationId) {
          locationSlots.push({
            ...slot.toObject(),
            studentGroup: timetable.studentGroup
          });
        }
      });
    });

    if (locationSlots.length === 0) {
      return res.status(404).json({
        success: false,
        message: `No timetable slots found for location ${locationId}`
      });
    }

    res.status(200).json({
      success: true,
      count: locationSlots.length,
      data: locationSlots
    });
  } catch (error) {
    console.error('Error fetching location timetable:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch location timetable',
      error: error.message
    });
  }
};

// Export timetable as CSV
exports.exportTimetableAsCsv = async (req, res) => {
  try {
    const { id } = req.params;

    // Validate ID
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid timetable ID'
      });
    }

    const timetable = await Timetable.findById(id);

    if (!timetable) {
      return res.status(404).json({
        success: false,
        message: 'Timetable not found'
      });
    }

    // Generate CSV content
    const csvContent = exportTimetableToCSV(timetable);

    // Set headers for file download
    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', `attachment; filename="timetable_${timetable.studentGroup}.csv"`);

    // Send CSV content
    res.send(csvContent);
  } catch (error) {
    console.error('Error exporting timetable as CSV:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to export timetable as CSV',
      error: error.message
    });
  }
};

// Export timetable as HTML
exports.exportTimetableAsHtml = async (req, res) => {
  try {
    const { id } = req.params;

    // Validate ID
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid timetable ID'
      });
    }

    const timetable = await Timetable.findById(id);

    if (!timetable) {
      return res.status(404).json({
        success: false,
        message: 'Timetable not found'
      });
    }

    // Generate HTML content
    const htmlContent = exportTimetableToHTML(timetable);

    // Set headers for file download
    res.setHeader('Content-Type', 'text/html');
    res.setHeader('Content-Disposition', `attachment; filename="timetable_${timetable.studentGroup}.html"`);

    // Send HTML content
    res.send(htmlContent);
  } catch (error) {
    console.error('Error exporting timetable as HTML:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to export timetable as HTML',
      error: error.message
    });
  }
};

// Export timetable as PDF
exports.exportTimetableAsPdf = async (req, res) => {
  try {
    const { id } = req.params;

    // Validate ID
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid timetable ID'
      });
    }

    const timetable = await Timetable.findById(id);

    if (!timetable) {
      return res.status(404).json({
        success: false,
        message: 'Timetable not found'
      });
    }

    // Generate PDF content
    const pdfBuffer = await exportTimetableToPDF(timetable);

    // Set headers for file download
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename="timetable_${timetable.studentGroup}.pdf"`);
    res.setHeader('Content-Length', pdfBuffer.length);

    // Send PDF content
    res.send(pdfBuffer);
  } catch (error) {
    console.error('Error exporting timetable as PDF:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to export timetable as PDF',
      error: error.message
    });
  }
};

// Regenerate timetables for specific academic year and semester
exports.regenerateTimetables = async (req, res) => {
  try {
    const { academicYear, semester } = req.body;

    // Validate input
    if (!academicYear || !semester) {
      return res.status(400).json({
        success: false,
        message: 'Academic year and semester are required'
      });
    }

    // Check if academic year is valid
    if (![1, 2, 3, 4].includes(Number(academicYear))) {
      return res.status(400).json({
        success: false,
        message: 'Academic year must be between 1 and 4'
      });
    }

    // Check if semester is valid
    if (![1, 2].includes(Number(semester))) {
      return res.status(400).json({
        success: false,
        message: 'Semester must be 1 or 2'
      });
    }

    // Delete existing timetables for the specified academic year and semester
    console.log(`Deleting existing timetables for Year ${academicYear}, Semester ${semester}...`);

    const deleteResult = await Timetable.deleteMany({
      academicYear: Number(academicYear),
      semester: Number(semester)
    });

    console.log(`Deleted ${deleteResult.deletedCount} existing timetables`);

    // Generate new timetables
    console.log(`Regenerating timetables for Year ${academicYear}, Semester ${semester}...`);

    const result = await timetableService.generateTimetables(Number(academicYear), Number(semester));

    console.log('Regeneration result:', result);

    if (!result.success) {
      return res.status(500).json({
        success: false,
        message: 'Error regenerating timetables',
        error: result.error
      });
    }

    return res.status(200).json({
      success: true,
      message: `Successfully regenerated ${result.count} timetables (${result.timetablesWithSlots} with scheduled sessions)`,
      count: result.count,
      timetablesWithSlots: result.timetablesWithSlots,
      deletedCount: deleteResult.deletedCount
    });
  } catch (error) {
    console.error('Error regenerating timetables:', error);
    res.status(500).json({
      success: false,
      message: 'Error regenerating timetables',
      error: error.message
    });
  }
};

// Generate timetables for all academic years and semesters
exports.generateAllTimetables = async (req, res) => {
  try {
    console.log('Starting generation of timetables for all academic years and semesters...');

    // Use the MongoClient directly
    const { MongoClient } = require('mongodb');
    const uri = 'mongodb://localhost:27017/tt-mgt-db';

    // Create a new MongoClient
    const client = new MongoClient(uri, {
      serverSelectionTimeoutMS: 30000,
      socketTimeoutMS: 75000,
      connectTimeoutMS: 30000,
      family: 4, // Use IPv4, skip trying IPv6
    });

    try {
      // Connect to the MongoDB server
      await client.connect();
      console.log('Connected to MongoDB using MongoClient');

      // Wait a moment to ensure connection is fully ready
      await new Promise(resolve => setTimeout(resolve, 1000));

    // Check if there are halls in the database
    const halls = await Hall.find();

    if (halls.length === 0) {
      await client.close();
      return res.status(400).json({
        success: false,
        message: 'No halls found in the database. Please add halls first.'
      });
    }

    // Check if there are staff members in the database
    const staff = await Staff.find();

    if (staff.length === 0) {
      await client.close();
      return res.status(400).json({
        success: false,
        message: 'No staff members found in the database. Please add staff members first.'
      });
    }

    // Check if there are student groups in the database
    const studentGroups = await Student.aggregate([
      {
        $match: {
          groupCode: { $ne: null }
        }
      },
      {
        $group: {
          _id: '$groupCode',
          count: { $sum: 1 }
        }
      }
    ]);

    if (studentGroups.length === 0) {
      await client.close();
      return res.status(400).json({
        success: false,
        message: 'No student groups found in the database. Please add students and create groups first.'
      });
    }

    // Check if there are course modules in the database
    const courseModules = await CourseModule.find();

    if (courseModules.length === 0) {
      await client.close();
      return res.status(400).json({
        success: false,
        message: 'No course modules found in the database. Please add course modules first.'
      });
    }

    // Generate timetables for all academic years and semesters
    const result = await timetableService.generateAllTimetables();

    console.log('Generation result:', result);

    if (!result.success) {
      await client.close();
      return res.status(500).json({
        success: false,
        message: 'Error generating timetables',
        error: result.error
      });
    }

    // Close the MongoDB client
    await client.close();
    console.log('MongoDB client closed');

    return res.status(200).json({
      success: true,
      message: `Successfully generated ${result.count} timetables (${result.timetablesWithSlots} with scheduled sessions)`,
      count: result.count,
      timetablesWithSlots: result.timetablesWithSlots
    });
    } catch (mongoErr) {
      console.error('MongoDB connection error:', mongoErr);
      return res.status(500).json({
        success: false,
        message: 'MongoDB connection error',
        error: mongoErr.message
      });
    }
  } catch (error) {
    console.error('Error in timetable controller:', error);

    // Make sure to close the MongoDB client if it exists
    try {
      if (client) {
        await client.close();
        console.log('MongoDB client closed after error');
      }
    } catch (closeError) {
      console.error('Error closing MongoDB client:', closeError);
    }

    res.status(500).json({
      success: false,
      message: 'Error in timetable controller',
      error: error.message
    });
  }
};
