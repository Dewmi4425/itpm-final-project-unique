/**
 * Simple implementation of express-async-handler
 * This utility wraps async route handlers to automatically catch errors
 * and pass them to the Express error handler
 * 
 * @param {Function} fn - The async function to wrap
 * @returns {Function} - The wrapped function that handles errors
 */
const asyncHandler = (fn) => (req, res, next) => {
  Promise.resolve(fn(req, res, next)).catch(next);
};

module.exports = asyncHandler;
