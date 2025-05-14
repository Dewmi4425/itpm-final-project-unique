const express = require('express');
const router = express.Router();
const {
  createCourseAssignment,
  getCourseAssignments,
  getCourseAssignmentById,
  updateCourseAssignment,
  deleteCourseAssignment,
  getCourseAssignmentsByStaffId,
  checkScheduleConflicts,
  generateStaffSchedule,
} = require('../controllers/courseAssignmentController');
const { protect, authorize } = require('../middleware/authMiddleware');

// All routes are protected and require admin role
router.use(protect);
router.use(authorize('admin'));

// Course assignment routes
router.route('/')
  .post(createCourseAssignment)
  .get(getCourseAssignments);

router.route('/:id')
  .get(getCourseAssignmentById)
  .put(updateCourseAssignment)
  .delete(deleteCourseAssignment);

router.route('/staff/:staffId')
  .get(getCourseAssignmentsByStaffId);

router.route('/staff/:staffId/schedule')
  .get(generateStaffSchedule);

router.route('/check-conflicts')
  .post(checkScheduleConflicts);

module.exports = router;
