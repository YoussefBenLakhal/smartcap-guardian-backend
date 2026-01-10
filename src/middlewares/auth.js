const jwt = require('jsonwebtoken');
const { sendError } = require('../utils/response');
const { HTTP_STATUS } = require('../utils/constants');

const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key-change-in-production';

// Authentication middleware
exports.authenticate = (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return sendError(res, 'No token provided', HTTP_STATUS.UNAUTHORIZED);
    }

    const token = authHeader.substring(7); // Remove 'Bearer ' prefix

    try {
      const decoded = jwt.verify(token, JWT_SECRET);
      req.user = decoded;
      next();
    } catch (error) {
      return sendError(res, 'Invalid or expired token', HTTP_STATUS.UNAUTHORIZED);
    }
  } catch (error) {
    return sendError(res, 'Authentication failed', HTTP_STATUS.UNAUTHORIZED);
  }
};

// Role-based authorization middleware
exports.authorize = (...allowedRoles) => {
  return (req, res, next) => {
    if (!req.user) {
      return sendError(res, 'Authentication required', HTTP_STATUS.UNAUTHORIZED);
    }

    if (!allowedRoles.includes(req.user.role)) {
      return sendError(res, 'Insufficient permissions', HTTP_STATUS.FORBIDDEN);
    }

    next();
  };
};



