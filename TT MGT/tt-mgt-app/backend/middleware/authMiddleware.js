const jwt = require('jsonwebtoken');
const User = require('../models/userModel');
const Staff = require('../models/staffModel');
const Student = require('../models/studentModel');

// Protect routes - verify JWT token
const protect = async (req, res, next) => {
  let token;

  // Check if token exists in headers
  if (
    req.headers.authorization &&
    req.headers.authorization.startsWith('Bearer')
  ) {
    token = req.headers.authorization.split(' ')[1];
  }
  // Check if token exists in query params (for file downloads)
  else if (req.query.token) {
    token = req.query.token;
  }

  if (token) {
    try {
      // Verify token
      const decoded = jwt.verify(token, process.env.JWT_SECRET || 'admin_secret_key_for_testing');

      // Special case for admin-id or admin-id-123456 (for testing purposes)
      if (decoded.id === 'admin-id' || decoded.id === 'admin-id-123456') {
        req.user = {
          _id: decoded.id,
          email: 'admin@gmail.com',
          firstName: 'Admin',
          lastName: 'User',
          role: 'admin'
        };
        console.log('Admin user authenticated via special case');
      } else {
        // Get user from the token (exclude password)
        try {
          // First try to find in User model
          req.user = await User.findById(decoded.id).select('-password');

          // If not found in User model, try Staff model
          if (!req.user) {
            const staff = await Staff.findById(decoded.id).select('-password');
            if (staff) {
              req.user = {
                _id: staff._id,
                email: staff.email,
                name: staff.name,
                staffId: staff.staffId,
                type: staff.type,
                specialization: staff.specialization,
                role: 'staff'
              };
              console.log(`Staff authenticated: ${req.user.email}, Role: ${req.user.role}`);
            }
          }

          // If not found in Staff model, try Student model
          if (!req.user) {
            const student = await Student.findById(decoded.id).select('-password');
            if (student) {
              req.user = {
                _id: student._id,
                email: student.email,
                name: student.name,
                studentId: student.studentId,
                specialization: student.specialization,
                academicYear: student.academicYear,
                semester: student.semester,
                groupCode: student.groupCode,
                role: 'student'
              };
              console.log(`Student authenticated: ${req.user.email}, Role: ${req.user.role}`);
            }
          }

          if (req.user) {
            console.log(`User authenticated: ${req.user.email}, Role: ${req.user.role}`);
          }
        } catch (error) {
          console.error('Error finding user:', error);
          res.status(401);
          throw new Error('Not authorized, invalid user ID');
        }

        if (!req.user) {
          console.error('User not found for ID:', decoded.id);
          res.status(401);
          throw new Error('Not authorized, user not found');
        }
      }

      next();
    } catch (error) {
      console.error('Token verification error:', error);
      console.error('Token that failed:', token);
      try {
        // Log the decoded token without verification to see what's in it
        const decodedWithoutVerify = jwt.decode(token);
        console.error('Token payload (without verification):', decodedWithoutVerify);
      } catch (decodeError) {
        console.error('Could not even decode token:', decodeError);
      }
      res.status(401);
      throw new Error('Not authorized, token failed');
    }
  } else {
    res.status(401);
    throw new Error('Not authorized, no token');
  }
};

// Role-based access control middleware
const authorize = (...roles) => {
  return (req, res, next) => {
    if (!req.user) {
      res.status(401);
      throw new Error('Not authorized, no user found');
    }

    // Special case for staff - if the user has type 'lecturer' or 'lab-instructor', they are also staff
    if (roles.includes('staff') && req.user.type &&
        (req.user.type === 'lecturer' || req.user.type === 'lab-instructor')) {
      console.log(`User with type ${req.user.type} granted staff access`);
      next();
      return;
    }

    if (!roles.includes(req.user.role)) {
      res.status(403);
      throw new Error(`Role ${req.user.role} is not authorized to access this resource. Required: ${roles.join(', ')}`);
    }

    next();
  };
};

module.exports = { protect, authorize };
