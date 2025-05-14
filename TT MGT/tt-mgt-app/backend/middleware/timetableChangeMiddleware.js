const { createTimetableOutdatedNotification } = require('../controllers/notificationController');
const { emitToRoles } = require('../utils/socketManager');

// Middleware to detect changes in timetable-related entities
const detectTimetableChanges = (entityType) => {
  return async (req, res, next) => {
    console.log(`Timetable change middleware activated for ${entityType} - ${req.method} ${req.originalUrl}`);

    // Store the original response methods
    const originalJson = res.json;
    const originalSend = res.send;

    // Override the response methods to detect successful operations
    res.json = async function(data) {
      // Check if the operation was successful
      if (res.statusCode >= 200 && res.statusCode < 300) {
        console.log(`Successful ${req.method} operation detected for ${entityType} with status ${res.statusCode}`);
        try {
          // Create notification for timetable outdated
          const notification = await createTimetableOutdatedNotification(
            entityType,
            req.user ? req.user.id : null
          );

          // Emit notification to admin users via WebSocket
          emitToRoles(['admin'], 'notification', notification);

          console.log(`Timetable outdated notification created and emitted for ${entityType} change`);
        } catch (error) {
          console.error('Error in timetable change middleware:', error);
        }
      } else {
        console.log(`Non-successful operation for ${entityType} with status ${res.statusCode} - no notification created`);
      }

      // Call the original method
      return originalJson.call(this, data);
    };

    res.send = async function(data) {
      // Check if the operation was successful
      if (res.statusCode >= 200 && res.statusCode < 300) {
        console.log(`Successful ${req.method} operation detected for ${entityType} with status ${res.statusCode}`);
        try {
          // Create notification for timetable outdated
          const notification = await createTimetableOutdatedNotification(
            entityType,
            req.user ? req.user.id : null
          );

          // Emit notification to admin users via WebSocket
          emitToRoles(['admin'], 'notification', notification);

          console.log(`Timetable outdated notification created and emitted for ${entityType} change`);
        } catch (error) {
          console.error('Error in timetable change middleware:', error);
        }
      } else {
        console.log(`Non-successful operation for ${entityType} with status ${res.statusCode} - no notification created`);
      }

      // Call the original method
      return originalSend.call(this, data);
    };

    next();
  };
};

module.exports = {
  detectTimetableChanges,
};
