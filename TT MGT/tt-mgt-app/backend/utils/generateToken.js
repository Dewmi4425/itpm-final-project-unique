const jwt = require('jsonwebtoken');

const generateToken = (id) => {
  // Use a fallback secret key if JWT_SECRET is not defined
  const secretKey = process.env.JWT_SECRET || 'admin_secret_key_for_testing';

  // Log the secret key being used (without revealing the actual value)
  console.log(`Generating token for user ID: ${id} using JWT_SECRET: ${secretKey ? '[SECRET]' : 'undefined'}`);

  // Log the environment variables to help diagnose issues
  console.log('Environment variables:', {
    NODE_ENV: process.env.NODE_ENV,
    JWT_SECRET_EXISTS: !!process.env.JWT_SECRET,
    JWT_SECRET_LENGTH: process.env.JWT_SECRET ? process.env.JWT_SECRET.length : 0
  });

  try {
    const token = jwt.sign({ id }, secretKey, {
      expiresIn: '30d',
    });

    // Log the token (first few characters only for security)
    const tokenPreview = token.substring(0, 20) + '...';
    console.log(`Generated token (preview): ${tokenPreview}`);

    return token;
  } catch (error) {
    console.error('Error generating token:', error);
    throw error;
  }
};

module.exports = generateToken;
