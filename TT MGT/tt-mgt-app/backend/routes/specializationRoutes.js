const express = require('express');
const router = express.Router();
const {
  createSpecialization,
  getSpecializations,
  getSpecializationById,
  updateSpecialization,
  deleteSpecialization,
} = require('../controllers/specializationController');
const { protect, authorize } = require('../middleware/authMiddleware');

// All routes are protected and require admin role
router.use(protect);
router.use(authorize('admin'));

// Specialization routes
router.route('/')
  .post(createSpecialization)
  .get(getSpecializations);

router.route('/:id')
  .get(getSpecializationById)
  .put(updateSpecialization)
  .delete(deleteSpecialization);

module.exports = router;
