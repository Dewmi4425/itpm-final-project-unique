const express = require('express');
const router = express.Router();
const {
  createHall,
  getHalls,
  getHallById,
  updateHall,
  deleteHall,
} = require('../controllers/hallController');
const { protect, authorize } = require('../middleware/authMiddleware');
const { detectTimetableChanges } = require('../middleware/timetableChangeMiddleware');

// All routes are protected and require admin role
router.use(protect);
router.use(authorize('admin'));

// Hall routes
router.route('/')
  .post(detectTimetableChanges('hall'), createHall)
  .get(getHalls);

router.route('/:id')
  .get(getHallById)
  .put(detectTimetableChanges('hall'), updateHall)
  .delete(detectTimetableChanges('hall'), deleteHall);

module.exports = router;
