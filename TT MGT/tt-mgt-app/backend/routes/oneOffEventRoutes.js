const express = require('express');
const router = express.Router();
const {
  suggestTimeSlots,
  createOneOffEvent,
  getOneOffEvents
} = require('../controllers/oneOffEventController');
const { protect, authorize } = require('../middleware/authMiddleware');

// All routes are protected and require admin role
router.use(protect);
router.use(authorize('admin'));

router.post('/suggest', suggestTimeSlots);
router.post('/create', createOneOffEvent);
router.get('/', getOneOffEvents);

module.exports = router;
