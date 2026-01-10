const express = require('express');
const router = express.Router();
const usersController = require('../controllers/usersController');
const { authenticate } = require('../middlewares/auth');

router.use(authenticate);

router.get('/', usersController.getAllUsers);

module.exports = router;
