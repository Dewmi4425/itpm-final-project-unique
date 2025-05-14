/**
 * Timetable Conflict Routes
 *
 * This file defines routes for checking and resolving timetable conflicts.
 */

const express = require('express');
const router = express.Router();
const { protect, authorize } = require('../middleware/authMiddleware');
const {
  checkConflict,
  checkBatchConflict,
  suggestAlternatives
} = require('../controllers/timetableConflictController');

// Routes
router.post('/check-conflict', protect, authorize('admin'), checkConflict);
router.post('/check-batch-conflicts', protect, authorize('admin'), checkBatchConflict);
router.post('/resolve-conflicts', protect, authorize('admin'), suggestAlternatives);

module.exports = router;
