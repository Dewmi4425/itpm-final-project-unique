const express = require('express');
const router = express.Router();
const {
  getCourseModules,
  getCourseModuleById,
  createCourseModule,
  updateCourseModule,
  deleteCourseModule,
  getCourseModulesBySpecialization,
  getCourseModulesByYearAndSemester,
} = require('../controllers/courseModuleController');
const { protect, authorize } = require('../middleware/authMiddleware');
const { detectTimetableChanges } = require('../middleware/timetableChangeMiddleware');

// Routes that can be accessed by both admin and staff
router.route('/')
  .get(protect, getCourseModules);

router.route('/:id')
  .get(protect, getCourseModuleById);

// Add a specific route for staff to get their assigned courses
router.route('/staff/:staffId')
  .get(protect, async (req, res) => {
    try {
      const staffId = req.params.staffId;

      // Check if the user is authorized to access this staff's courses
      if (req.user.role !== 'admin' && req.user._id.toString() !== staffId) {
        res.status(403);
        throw new Error('Not authorized to access this staff member\'s courses');
      }

      // Find courses where this staff is either a lecturer or lab instructor
      const CourseModule = require('../models/courseModuleModel');
      const courses = await CourseModule.find({
        $or: [
          { staff: staffId },
          { labInstructor: staffId }
        ]
      })
      .populate('staff', 'name staffId type specialization')
      .populate('labInstructor', 'name staffId type specialization')
      .populate('studentGroups', 'name studentId');

      res.json(courses);
    } catch (error) {
      res.status(res.statusCode === 200 ? 500 : res.statusCode);
      res.json({
        message: error.message,
        stack: process.env.NODE_ENV === 'production' ? null : error.stack,
      });
    }
  });

router.route('/specialization/:specialization')
  .get(protect, getCourseModulesBySpecialization);

router.route('/year/:year/semester/:semester')
  .get(protect, getCourseModulesByYearAndSemester);

// Routes that require admin access
router.route('/')
  .post(protect, authorize('admin'), detectTimetableChanges('course'), createCourseModule);

router.route('/:id')
  .put(protect, authorize('admin'), detectTimetableChanges('course'), updateCourseModule)
  .delete(protect, authorize('admin'), detectTimetableChanges('course'), deleteCourseModule);

module.exports = router;
