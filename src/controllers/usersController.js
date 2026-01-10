const User = require('../models/User');
const { sendSuccess, sendError } = require('../utils/response');

exports.getAllUsers = async (req, res, next) => {
  try {
    const users = await User.getAll();
    sendSuccess(res, 'Users retrieved successfully', users);
  } catch (error) {
    next(error);
  }
};
