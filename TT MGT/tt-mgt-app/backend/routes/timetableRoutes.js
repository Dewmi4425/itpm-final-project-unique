const express = require('express');
const router = express.Router();
const { protect, authorize } = require('../middleware/authMiddleware');
const {
  generateTimetables,
  generateAllTimetables,
  regenerateTimetables,
  getAllTimetables,
  getTimetableById,
  getTimetableByStudentGroup,
  getTimetableByStaff,
  getTimetableByLocation,
  exportTimetableAsCsv,
  exportTimetableAsHtml,
  exportTimetableAsPdf,
  deleteTimetable,
  deleteAllTimetables
} = require('../controllers/timetableController');

// Generate timetables for specific academic year and semester (admin only)
router.post('/generate', protect, authorize('admin'), generateTimetables);

// Regenerate timetables for specific academic year and semester (admin only)
router.post('/regenerate', protect, authorize('admin'), regenerateTimetables);

// Generate timetables for all academic years and semesters (admin only)
router.post('/generate-all', protect, authorize('admin'), generateAllTimetables);

// Export timetable as CSV
router.get('/export/csv/:id', protect, exportTimetableAsCsv);

// Export timetable as HTML
router.get('/export/html/:id', protect, exportTimetableAsHtml);

// Export timetable as PDF
router.get('/export/pdf/:id', protect, exportTimetableAsPdf);

// Get timetable by student group
router.get('/group/:studentGroup', protect, getTimetableByStudentGroup);

// Get timetable by staff
router.get('/staff/:staffId', protect, getTimetableByStaff);

// Get timetable by location
router.get('/location/:locationId', protect, getTimetableByLocation);

// Get all timetables
router.get('/', protect, getAllTimetables);

// Delete all timetables (admin only)
router.post('/delete-all', protect, authorize('admin'), deleteAllTimetables);

// Get timetable by ID
router.get('/:id', protect, getTimetableById);

// Delete timetable by ID (admin only)
router.delete('/:id', protect, authorize('admin'), deleteTimetable);

module.exports = router;
