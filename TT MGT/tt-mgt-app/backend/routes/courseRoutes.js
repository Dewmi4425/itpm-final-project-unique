const express = require('express');
const router = express.Router();
const {
  createCourse,
  getCourses,
  getCourseById,
  updateCourse,
  deleteCourse,
  getCoursesBySpecialization,
} = require('../controllers/courseController');
const { protect, authorize } = require('../middleware/authMiddleware');

// All routes are protected
router.use(protect);

// Routes that can be accessed by both admin and staff
router.route('/')
  .get(getCourses);

// Routes that require admin role
router.use(authorize('admin'));

// Admin-only course routes
router.route('/')
  .post(createCourse);

router.route('/specialization/:specializationId')
  .get(getCoursesBySpecialization);

router.route('/:id')
  .get(getCourseById)
  .put(updateCourse)
  .delete(deleteCourse);

module.exports = router;
