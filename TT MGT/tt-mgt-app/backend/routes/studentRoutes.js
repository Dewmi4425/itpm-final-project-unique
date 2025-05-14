const express = require('express');
const router = express.Router();
const {
  createStudent,
  getStudents,
  getStudentById,
  updateStudent,
  deleteStudent,
  autoGroupStudents,
  getStudentsByGroup,
  getAllGroups,
} = require('../controllers/studentController');
const { protect, authorize } = require('../middleware/authMiddleware');
const { detectTimetableChanges } = require('../middleware/timetableChangeMiddleware');

// All routes are protected and require admin role
router.use(protect);
router.use(authorize('admin'));

// Student routes
router.route('/')
  .post(detectTimetableChanges('student'), createStudent)
  .get(getStudents);

router.route('/auto-group')
  .post(detectTimetableChanges('student'), autoGroupStudents);

router.route('/groups')
  .get(getAllGroups);

router.route('/group/:groupCode')
  .get(getStudentsByGroup);

router.route('/:id')
  .get(getStudentById)
  .put(detectTimetableChanges('student'), updateStudent)
  .delete(detectTimetableChanges('student'), deleteStudent);

module.exports = router;
