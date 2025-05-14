const jwt = require('jsonwebtoken');
require('dotenv').config();

// Generate a token for the admin user
const adminId = 'admin-id';
const adminToken = jwt.sign({ id: adminId }, process.env.JWT_SECRET, {
  expiresIn: '30d',
});

console.log('Admin Token:');
console.log(adminToken);

// Generate a token for a regular user
const userId = 'user-id';
const userToken = jwt.sign({ id: userId }, process.env.JWT_SECRET, {
  expiresIn: '30d',
});

console.log('\nUser Token:');
console.log(userToken);

// Verify the admin token
try {
  const decoded = jwt.verify(adminToken, process.env.JWT_SECRET);
  console.log('\nAdmin Token Verification:');
  console.log('Valid:', true);
  console.log('Decoded:', decoded);
} catch (error) {
  console.log('\nAdmin Token Verification:');
  console.log('Valid:', false);
  console.log('Error:', error.message);
}

// Test the hardcoded token
const hardcodedToken = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6ImFkbWluLWlkIiwiaWF0IjoxNjE2MjM5MDIyfQ.tYs7irYr4tCCpK5LyHhmSbr7uCQVc3Gp-5Y9581YFQs';

try {
  const decoded = jwt.verify(hardcodedToken, process.env.JWT_SECRET);
  console.log('\nHardcoded Token Verification:');
  console.log('Valid:', true);
  console.log('Decoded:', decoded);
} catch (error) {
  console.log('\nHardcoded Token Verification:');
  console.log('Valid:', false);
  console.log('Error:', error.message);
}
