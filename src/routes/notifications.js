const express = require('express');
const router = express.Router();
const notificationsController = require('../controllers/notificationsController');
const { authenticate } = require('../middlewares/auth');

router.use(authenticate);

router.get('/', notificationsController.getNotifications);
router.get('/unread-count', notificationsController.getUnreadCount);
router.get('/:notificationId', notificationsController.getNotificationById);
router.patch('/:notificationId/read', notificationsController.markAsRead);
router.patch('/read-all', notificationsController.markAllAsRead);
router.delete('/:notificationId', notificationsController.deleteNotification);

module.exports = router;

