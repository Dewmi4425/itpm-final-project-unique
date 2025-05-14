const jwt = require('jsonwebtoken');
const mongoose = require('mongoose');
const dotenv = require('dotenv');

// Load environment variables
dotenv.config();

// Mock request and response objects
const mockReq = {
  headers: {
    authorization: 'Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6ImFkbWluLWlkIiwiaWF0IjoxNzQ2MTc3NDg0LCJleHAiOjE3NDg3Njk0ODR9.TzuWY69MlDiFWxETS0bWTyoJur_GhE8tLqsBT2IBs2I'
  }
};

const mockRes = {
  status: (code) => {
    console.log(`Response status set to: ${code}`);
    mockRes.statusCode = code;
    return mockRes;
  },
  json: (data) => {
    console.log('Response data:', data);
    return mockRes;
  },
  statusCode: 200
};

// Test JWT verification directly
console.log('\nTesting JWT verification directly:');
try {
  const token = mockReq.headers.authorization.split(' ')[1];
  const decoded = jwt.verify(token, process.env.JWT_SECRET);
  console.log('Token verification successful!');
  console.log('Decoded token:', decoded);
} catch (error) {
  console.error('Token verification failed:', error.message);
}

// Create a mock next function
const mockNext = () => {
  console.log('Next function called - middleware passed');
};

// Import the auth middleware
const { protect } = require('./middleware/authMiddleware');

// Connect to MongoDB (needed for User.findById)
mongoose.connect(process.env.MONGO_URI)
  .then(() => {
    console.log('\nMongoDB Connected');
    
    // Test the protect middleware
    console.log('\nTesting protect middleware:');
    protect(mockReq, mockRes, mockNext)
      .then(() => {
        console.log('User from middleware:', mockReq.user);
        
        // Disconnect from MongoDB
        mongoose.disconnect()
          .then(() => console.log('MongoDB Disconnected'))
          .catch(err => console.error('Error disconnecting from MongoDB:', err));
      })
      .catch(err => {
        console.error('Middleware error:', err);
        
        // Disconnect from MongoDB
        mongoose.disconnect()
          .then(() => console.log('MongoDB Disconnected'))
          .catch(err => console.error('Error disconnecting from MongoDB:', err));
      });
  })
  .catch(err => {
    console.error('MongoDB Connection Error:', err);
  });
