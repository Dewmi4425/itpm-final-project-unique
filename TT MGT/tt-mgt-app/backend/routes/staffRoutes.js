const express = require('express');
const router = express.Router();
const {
  registerStaff,
  getStaff,
  getStaffById,
  updateStaff,
  deleteStaff,
  updateStaffAvailability,
  authStaff,
} = require('../controllers/staffController');
const { protect, authorize } = require('../middleware/authMiddleware');
const { detectTimetableChanges } = require('../middleware/timetableChangeMiddleware');

// Public routes
router.post('/login', authStaff);

// Admin-only routes
router.route('/')
  .post(protect, authorize('admin'), detectTimetableChanges('staff'), registerStaff)
  .get(protect, authorize('admin'), getStaff);

router.route('/:id')
  .get(protect, authorize('admin'), getStaffById)
  .put(protect, authorize('admin'), detectTimetableChanges('staff'), updateStaff)
  .delete(protect, authorize('admin'), detectTimetableChanges('staff'), deleteStaff);

router.route('/:id/availability')
  .put(protect, authorize('admin'), detectTimetableChanges('staff'), updateStaffAvailability);

module.exports = router;
