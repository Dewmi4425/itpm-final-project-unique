const express = require('express');
const router = express.Router();
const {
  authStaff,
  getStaffProfile,
} = require('../controllers/staffAuthController');
const { protect, authorize } = require('../middleware/authMiddleware');
const jwt = require('jsonwebtoken');

// Public routes
router.post('/login', authStaff);

// Protected routes
router.route('/profile')
  .get(protect, authorize('staff'), getStaffProfile);

// Debug route to check token
router.post('/debug-token', (req, res) => {
  try {
    const { token } = req.body;

    if (!token) {
      return res.status(400).json({ message: 'No token provided' });
    }

    // Try to decode the token without verification first
    const decoded = jwt.decode(token);
    console.log('Token payload (without verification):', decoded);

    // Now try to verify the token
    const secretKey = process.env.JWT_SECRET || 'admin_secret_key_for_testing';
    const verified = jwt.verify(token, secretKey);

    return res.json({
      message: 'Token is valid',
      decoded: verified,
      tokenInfo: {
        issuedAt: new Date(decoded.iat * 1000).toISOString(),
        expiresAt: new Date(decoded.exp * 1000).toISOString(),
        timeRemaining: Math.floor((decoded.exp - Date.now() / 1000) / 60) + ' minutes'
      }
    });
  } catch (error) {
    console.error('Token debug error:', error);
    return res.status(401).json({
      message: 'Invalid token',
      error: error.message
    });
  }
});

module.exports = router;
