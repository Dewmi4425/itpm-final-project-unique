const express = require('express');
const router = express.Router();
const {
  authStudent,
  getStudentProfile,
} = require('../controllers/studentAuthController');
const { protect, authorize } = require('../middleware/authMiddleware');

// Public routes
router.post('/login', authStudent);

// Protected routes
router.route('/profile')
  .get(protect, authorize('student'), getStudentProfile);

module.exports = router;
