const Notification = require('../models/notificationModel');
const asyncHandler = require('../utils/asyncHandler');

// Create a new notification
const createNotification = asyncHandler(async (notificationData) => {
  try {
    const notification = await Notification.create(notificationData);
    return notification;
  } catch (error) {
    console.error('Error creating notification:', error);
    throw new Error('Failed to create notification');
  }
});

// Get all notifications for a specific user type (admin, staff, student)
const getNotifications = asyncHandler(async (req, res) => {
  const userType = req.user.role || 'admin'; // Default to admin if role not specified
  const { limit = 20, skip = 0, isRead } = req.query;

  const query = {
    targetUsers: userType,
    ...(isRead !== undefined && { isRead: isRead === 'true' }),
  };

  try {
    const notifications = await Notification.find(query)
      .sort({ createdAt: -1 })
      .limit(parseInt(limit))
      .skip(parseInt(skip));

    const total = await Notification.countDocuments(query);
    const unreadCount = await Notification.countDocuments({
      targetUsers: userType,
      isRead: false,
    });

    res.json({
      notifications,
      total,
      unreadCount,
      hasMore: total > parseInt(skip) + notifications.length,
    });
  } catch (error) {
    console.error('Error fetching notifications:', error);
    res.status(500).json({ message: 'Failed to fetch notifications' });
  }
});

// Mark notification as read
const markAsRead = asyncHandler(async (req, res) => {
  const { id } = req.params;

  try {
    const notification = await Notification.findById(id);

    if (!notification) {
      return res.status(404).json({ message: 'Notification not found' });
    }

    notification.isRead = true;
    await notification.save();

    res.json({ message: 'Notification marked as read', notification });
  } catch (error) {
    console.error('Error marking notification as read:', error);
    res.status(500).json({ message: 'Failed to update notification' });
  }
});

// Mark all notifications as read for a user type
const markAllAsRead = asyncHandler(async (req, res) => {
  const userType = req.user.role || 'admin';

  try {
    await Notification.updateMany(
      { targetUsers: userType, isRead: false },
      { isRead: true }
    );

    res.json({ message: 'All notifications marked as read' });
  } catch (error) {
    console.error('Error marking all notifications as read:', error);
    res.status(500).json({ message: 'Failed to update notifications' });
  }
});

// Create timetable outdated notification
const createTimetableOutdatedNotification = asyncHandler(async (entityType, userId = null) => {
  console.log(`Creating timetable outdated notification for ${entityType} change by user ${userId}`);
  const message = `Timetable is now outdated due to changes in ${entityType} data. Please regenerate the timetable.`;

  try {
    const notification = await createNotification({
      message,
      type: 'timetable-outdated',
      targetUsers: ['admin'],
      relatedEntity: entityType,
      actionRequired: true,
      actionLink: '/timetables/regenerate',
      createdBy: userId,
    });

    console.log('Notification created successfully:', notification);
    // Return the notification to be emitted via WebSocket
    return notification;
  } catch (error) {
    console.error('Error creating timetable outdated notification:', error);
    throw new Error('Failed to create timetable outdated notification');
  }
});

module.exports = {
  createNotification,
  getNotifications,
  markAsRead,
  markAllAsRead,
  createTimetableOutdatedNotification,
};
