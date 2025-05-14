import React, { createContext, useState, useEffect, useContext } from 'react';
import io from 'socket.io-client';
import api from '../utils/api';
import { useAuth } from './AuthContext';

const NotificationContext = createContext();

export const useNotifications = () => useContext(NotificationContext);

export const NotificationProvider = ({ children }) => {
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [socket, setSocket] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const { user } = useAuth();

  // Initialize Socket.IO connection
  useEffect(() => {
    if (!user) return;

    // Get token from localStorage directly or from user object
    const token = localStorage.getItem('token') || (user && user.token);

    if (!token) {
      console.error('No authentication token found for Socket.IO connection');
      return;
    }

    // Create Socket.IO connection
    const socketInstance = io(process.env.REACT_APP_API_URL || 'http://localhost:5000', {
      auth: {
        token: token,
      },
    });

    // Socket event handlers
    socketInstance.on('connect', () => {
      console.log('Socket.IO connected');
    });

    socketInstance.on('disconnect', () => {
      console.log('Socket.IO disconnected');
    });

    socketInstance.on('error', (error) => {
      console.error('Socket.IO error:', error);
    });

    // Handle incoming notifications
    socketInstance.on('notification', (notification) => {
      console.log('Received notification:', notification);

      if (notification) {
        // Add the new notification to the list
        setNotifications((prev) => [notification, ...prev]);

        // Update unread count
        setUnreadCount((prev) => prev + 1);
      } else {
        console.warn('Received null or undefined notification');
      }
    });

    setSocket(socketInstance);

    // Cleanup on unmount
    return () => {
      if (socketInstance) {
        socketInstance.disconnect();
      }
    };
  }, [user]);

  // Fetch notifications from API
  useEffect(() => {
    const fetchNotifications = async () => {
      if (!user) {
        setIsLoading(false);
        return;
      }

      // Get token from localStorage directly or from user object
      const token = localStorage.getItem('token') || (user && user.token);

      if (!token) {
        console.error('No authentication token found for fetching notifications');
        setIsLoading(false);
        return;
      }

      try {
        setIsLoading(true);
        const response = await api.get('/api/notifications');
        // Filter out any null notifications
        const validNotifications = (response.data.notifications || []).filter(notification => notification !== null);
        setNotifications(validNotifications);
        setUnreadCount(response.data.unreadCount || 0);
      } catch (error) {
        console.error('Error fetching notifications:', error);
        // Clear notifications on error to prevent showing stale data
        setNotifications([]);
        setUnreadCount(0);
      } finally {
        setIsLoading(false);
      }
    };

    fetchNotifications();
  }, [user]);

  // Mark a notification as read
  const markAsRead = async (id) => {
    try {
      await api.put(`/api/notifications/${id}/read`);

      // Update local state
      setNotifications((prev) =>
        prev.map((notification) =>
          notification && notification._id === id
            ? { ...notification, isRead: true }
            : notification
        )
      );

      // Update unread count
      setUnreadCount((prev) => Math.max(0, prev - 1));
    } catch (error) {
      console.error('Error marking notification as read:', error);
    }
  };

  // Mark all notifications as read
  const markAllAsRead = async () => {
    try {
      await api.put('/api/notifications/read-all');

      // Update local state
      setNotifications((prev) =>
        prev.map((notification) =>
          notification ? { ...notification, isRead: true } : notification
        )
      );

      // Reset unread count
      setUnreadCount(0);
    } catch (error) {
      console.error('Error marking all notifications as read:', error);
    }
  };

  const value = {
    notifications,
    unreadCount,
    isLoading,
    markAsRead,
    markAllAsRead,
    socket, // Include socket in the context value
  };

  return (
    <NotificationContext.Provider value={value}>
      {children}
    </NotificationContext.Provider>
  );
};

export default NotificationContext;
