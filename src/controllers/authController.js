const User = require('../models/User');
const jwt = require('jsonwebtoken');
const { sendSuccess, sendError } = require('../utils/response');
const { HTTP_STATUS } = require('../utils/constants');
const { ValidationError } = require('../utils/errors');

const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key-change-in-production';
const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || '7d';

// Generate JWT token
const generateToken = (user) => {
  return jwt.sign(
    { 
      userId: user.user_id,
      email: user.email,
      role: user.role 
    },
    JWT_SECRET,
    { expiresIn: JWT_EXPIRES_IN }
  );
};

exports.register = async (req, res, next) => {
  try {
    const { email, password, name, role, profile_picture_url } = req.body;
    const errors = [];

    // Validation with detailed error messages
    if (!name || !name.trim()) {
      errors.push({ field: 'name', message: 'Name is required' });
    } else if (name.trim().length < 2) {
      errors.push({ field: 'name', message: 'Name must be at least 2 characters' });
    }

    if (!email || !email.trim()) {
      errors.push({ field: 'email', message: 'Email is required' });
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      errors.push({ field: 'email', message: 'Please enter a valid email address' });
    }

    if (!password) {
      errors.push({ field: 'password', message: 'Password is required' });
    } else if (password.length < 6) {
      errors.push({ field: 'password', message: 'Password must be at least 6 characters' });
    } else if (!/(?=.*[a-z])(?=.*[A-Z])/.test(password)) {
      errors.push({ field: 'password', message: 'Password must contain at least one uppercase and one lowercase letter' });
    }

    if (!role) {
      errors.push({ field: 'role', message: 'Role is required' });
    } else if (!['TECHNICIAN', 'SUPERVISOR', 'ADMIN'].includes(role)) {
      errors.push({ field: 'role', message: 'Invalid role selected' });
    }

    // If there are validation errors, return them
    if (errors.length > 0) {
      return res.status(HTTP_STATUS.BAD_REQUEST).json({
        status: 'ERROR',
        message: 'Validation failed',
        errors: errors
      });
    }

    // Check if user already exists
    const existingUser = await User.findByEmail(email.trim().toLowerCase());
    if (existingUser) {
      return res.status(HTTP_STATUS.CONFLICT).json({
        status: 'ERROR',
        message: 'User with this email already exists',
        errors: [{ field: 'email', message: 'This email is already registered' }]
      });
    }

    // Create user
    const user = await User.create({ 
      email: email.trim().toLowerCase(), 
      password, 
      name: name.trim(), 
      role,
      profile_picture_url: typeof profile_picture_url === 'string' && profile_picture_url.trim() ? profile_picture_url.trim() : undefined,
    });

    // Generate token
    const token = generateToken(user);

    // Return user data (without password)
    const userData = {
      id: user.user_id,
      email: user.email,
      name: user.name,
      role: user.role,
      profile_picture_url: user.profile_picture_url || null,
    };

    sendSuccess(res, 'User registered successfully', { token, user: userData }, HTTP_STATUS.CREATED);
  } catch (error) {
    next(error);
  }
};

exports.login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    // Validation
    if (!email || !password) {
      throw new ValidationError('Email and password are required');
    }

    // Find user
    const user = await User.findByEmail(email);
    if (!user) {
      return sendError(res, 'Invalid email or password', HTTP_STATUS.UNAUTHORIZED);
    }

    // Verify password
    const isValidPassword = await User.verifyPassword(password, user.password_hash);
    if (!isValidPassword) {
      return sendError(res, 'Invalid email or password', HTTP_STATUS.UNAUTHORIZED);
    }

    // Generate token
    const token = generateToken(user);

    // Return user data (without password)
    const userData = {
      id: user.user_id,
      email: user.email,
      name: user.name,
      role: user.role,
      profile_picture_url: user.profile_picture_url || null,
    };

    sendSuccess(res, 'Login successful', { token, user: userData });
  } catch (error) {
    next(error);
  }
};

exports.getCurrentUser = async (req, res, next) => {
  try {
    const user = await User.findById(req.user.userId);
    if (!user) {
      return sendError(res, 'User not found', HTTP_STATUS.NOT_FOUND);
    }

    const userData = {
      id: user.user_id,
      email: user.email,
      name: user.name,
      role: user.role,
      profile_picture_url: user.profile_picture_url || null,
    };

    sendSuccess(res, 'User retrieved successfully', userData);
  } catch (error) {
    next(error);
  }
};

exports.updateProfilePicture = async (req, res, next) => {
  try {
    const { profile_picture_url } = req.body;

    if (!profile_picture_url || !String(profile_picture_url).trim()) {
      throw new ValidationError('profile_picture_url is required');
    }

    const updated = await User.updateProfilePicture(req.user.userId, String(profile_picture_url).trim());

    const userData = {
      id: updated.user_id,
      email: updated.email,
      name: updated.name,
      role: updated.role,
      profile_picture_url: updated.profile_picture_url || null,
    };

    sendSuccess(res, 'Profile picture updated successfully', userData);
  } catch (error) {
    next(error);
  }
};

exports.updateCurrentUser = async (req, res, next) => {
  try {
    const { name, email, profile_picture_url } = req.body;

    const updates = {};
    if (typeof name === 'string' && name.trim()) updates.name = name.trim();
    if (typeof email === 'string' && email.trim()) updates.email = email.trim().toLowerCase();
    if (typeof profile_picture_url === 'string' && profile_picture_url.trim()) updates.profile_picture_url = profile_picture_url.trim();

    if (Object.keys(updates).length === 0) {
      throw new ValidationError('At least one field is required (name, email, profile_picture_url)');
    }

    // If changing email, ensure it's not used by someone else
    if (updates.email) {
      const existing = await User.findByEmail(updates.email);
      if (existing && existing.user_id !== req.user.userId) {
        return res.status(HTTP_STATUS.CONFLICT).json({
          status: 'ERROR',
          message: 'User with this email already exists',
          errors: [{ field: 'email', message: 'This email is already registered' }]
        });
      }
    }

    const updated = await User.updateProfile(req.user.userId, updates);

    const userData = {
      id: updated.user_id,
      email: updated.email,
      name: updated.name,
      role: updated.role,
      profile_picture_url: updated.profile_picture_url || null,
    };

    sendSuccess(res, 'Profile updated successfully', userData);
  } catch (error) {
    next(error);
  }
};

