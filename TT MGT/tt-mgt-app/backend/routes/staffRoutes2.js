const express = require('express');
const router = express.Router();
const {
  registerStaff,
  getStaff,
  getStaffById,
  updateStaff,
  deleteStaff,
  updateStaffAvailability,
  addTimeSlot,
  removeTimeSlot,
  authStaff,
} = require('../controllers/staffController2');
const { protect, authorize } = require('../middleware/authMiddleware');

// Public routes
router.post('/login', authStaff);

// Admin-only routes
router.route('/')
  .post(protect, authorize('admin'), registerStaff)
  .get(protect, authorize('admin'), getStaff);

router.route('/:id')
  .get(protect, authorize('admin'), getStaffById)
  .put(protect, authorize('admin'), updateStaff)
  .delete(protect, authorize('admin'), deleteStaff);

router.route('/:id/availability')
  .put(protect, authorize('admin'), updateStaffAvailability);

router.route('/:id/availability/:day')
  .post(protect, authorize('admin'), addTimeSlot);

router.route('/:id/availability/:day/:slotId')
  .delete(protect, authorize('admin'), removeTimeSlot);

module.exports = router;
