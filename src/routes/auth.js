const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');
const { authenticate } = require('../middlewares/auth');

// Public routes
router.post('/register', authController.register);
router.post('/login', authController.login);

// Protected routes
router.get('/me', authenticate, authController.getCurrentUser);
router.put('/me/profile-picture', authenticate, authController.updateProfilePicture);
router.put('/me', authenticate, authController.updateCurrentUser);

module.exports = router;



