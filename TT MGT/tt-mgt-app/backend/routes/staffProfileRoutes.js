const express = require('express');
const router = express.Router();
const {
  createStaffProfile,
  getStaffProfiles,
  getStaffProfileById,
  getStaffProfileByUserId,
  updateStaffProfile,
  deleteStaffProfile,
  updateStaffAvailability,
} = require('../controllers/staffProfileController');
const { protect, authorize } = require('../middleware/authMiddleware');

// All routes are protected
router.use(protect);

// Routes that require admin role
router.route('/')
  .post(authorize('admin'), createStaffProfile)
  .get(authorize('admin'), getStaffProfiles);

router.route('/:id')
  .get(authorize('admin'), getStaffProfileById)
  .put(authorize('admin'), updateStaffProfile)
  .delete(authorize('admin'), deleteStaffProfile);

// Routes that can be accessed by admin or the staff member
router.route('/user/:userId')
  .get(getStaffProfileByUserId);

router.route('/:id/availability')
  .put(updateStaffAvailability);

module.exports = router;
