const express = require('express');
const router = express.Router();
const { protect, authorize } = require('../middleware/authMiddleware');
const { deleteAllTimetables } = require('../controllers/timetableDeleteController');

// Delete all timetables (admin only)
router.post('/delete-all', protect, authorize('admin'), deleteAllTimetables);

module.exports = router;
