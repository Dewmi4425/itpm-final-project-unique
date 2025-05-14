const express = require('express');
const router = express.Router();
const {
  createStaffAssignment,
  getStaffAssignments,
  getStaffAssignmentById,
  updateStaffAssignment,
  deleteStaffAssignment,
  getStaffAssignmentsByStaffId,
  getStaffAssignmentsByCourseId,
  checkScheduleConflicts,
} = require('../controllers/staffAssignmentController');
const { protect, authorize } = require('../middleware/authMiddleware');

// All routes are protected
router.use(protect);

// Routes that require admin role
router.route('/')
  .post(authorize('admin'), createStaffAssignment)
  .get(authorize('admin'), getStaffAssignments);

router.route('/:id')
  .get(authorize('admin'), getStaffAssignmentById)
  .put(authorize('admin'), updateStaffAssignment)
  .delete(authorize('admin'), deleteStaffAssignment);

router.route('/course/:courseId')
  .get(authorize('admin'), getStaffAssignmentsByCourseId);

router.route('/check-conflicts')
  .post(authorize('admin'), checkScheduleConflicts);

// Routes that can be accessed by admin or the staff member
router.route('/staff/:staffId')
  .get(getStaffAssignmentsByStaffId);

module.exports = router;
