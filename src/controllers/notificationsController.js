const Notification = require('../models/Notification');
const { sendSuccess, sendError } = require('../utils/response');
const { HTTP_STATUS } = require('../utils/constants');
const { NotFoundError, ValidationError } = require('../utils/errors');

exports.getNotifications = async (req, res, next) => {
  try {
    const userId = req.user.userId;
    const { limit, offset, unreadOnly } = req.query;
    
    const options = {
      limit: limit ? parseInt(limit, 10) : 50,
      offset: offset ? parseInt(offset, 10) : 0,
      unreadOnly: unreadOnly === 'true'
    };
    
    const notifications = await Notification.getAll(userId, options);
    const unreadCount = await Notification.getUnreadCount(userId);
    
    sendSuccess(res, 'Notifications retrieved successfully', {
      notifications,
      unreadCount,
      total: notifications.length
    });
  } catch (error) {
    next(error);
  }
};

exports.getNotificationById = async (req, res, next) => {
  try {
    const { notificationId } = req.params;
    const userId = req.user.userId;
    
    const notification = await Notification.getById(notificationId, userId);
    
    if (!notification) {
      throw new NotFoundError('Notification not found');
    }
    
    sendSuccess(res, 'Notification retrieved successfully', notification);
  } catch (error) {
    next(error);
  }
};

exports.getUnreadCount = async (req, res, next) => {
  try {
    const userId = req.user.userId;
    const count = await Notification.getUnreadCount(userId);
    
    sendSuccess(res, 'Unread count retrieved successfully', { count });
  } catch (error) {
    next(error);
  }
};

exports.markAsRead = async (req, res, next) => {
  try {
    const { notificationId } = req.params;
    const userId = req.user.userId;
    
    const notification = await Notification.markAsRead(notificationId, userId);
    
    if (!notification) {
      throw new NotFoundError('Notification not found');
    }
    
    sendSuccess(res, 'Notification marked as read', notification);
  } catch (error) {
    next(error);
  }
};

exports.markAllAsRead = async (req, res, next) => {
  try {
    const userId = req.user.userId;
    await Notification.markAllAsRead(userId);
    
    sendSuccess(res, 'All notifications marked as read');
  } catch (error) {
    next(error);
  }
};

exports.deleteNotification = async (req, res, next) => {
  try {
    const { notificationId } = req.params;
    const userId = req.user.userId;
    
    const notification = await Notification.delete(notificationId, userId);
    
    if (!notification) {
      throw new NotFoundError('Notification not found');
    }
    
    sendSuccess(res, 'Notification deleted successfully');
  } catch (error) {
    next(error);
  }
};

