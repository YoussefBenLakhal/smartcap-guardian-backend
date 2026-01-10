const { HTTP_STATUS, DB_ERROR_CODES } = require('./constants');

/**
 * Custom API Error class
 */
class ApiError extends Error {
  constructor(message, statusCode = HTTP_STATUS.INTERNAL_SERVER_ERROR, details = null) {
    super(message);
    this.statusCode = statusCode;
    this.details = details;
    this.name = 'ApiError';
  }
}

/**
 * Validation Error
 */
class ValidationError extends ApiError {
  constructor(message, details = null) {
    super(message, HTTP_STATUS.BAD_REQUEST, details);
    this.name = 'ValidationError';
  }
}

/**
 * Not Found Error
 */
class NotFoundError extends ApiError {
  constructor(message = 'Resource not found') {
    super(message, HTTP_STATUS.NOT_FOUND);
    this.name = 'NotFoundError';
  }
}

/**
 * Conflict Error (duplicate)
 */
class ConflictError extends ApiError {
  constructor(message = 'Conflict') {
    super(message, HTTP_STATUS.CONFLICT);
    this.name = 'ConflictError';
  }
}

/**
 * Handle database errors
 */
const handleDatabaseError = (error) => {
  switch (error.code) {
    case DB_ERROR_CODES.UNIQUE_CONSTRAINT_VIOLATION:
      return new ConflictError(`Duplicate entry: ${error.detail}`);
    
    case DB_ERROR_CODES.FOREIGN_KEY_VIOLATION:
      return new ApiError('Referenced record not found', HTTP_STATUS.BAD_REQUEST);
    
    case DB_ERROR_CODES.VALUE_TOO_LONG:
      return new ValidationError('Value too long for field');
    
    case DB_ERROR_CODES.NOT_NULL_VIOLATION:
      return new ValidationError(`Required field missing: ${error.column}`);
    
    default:
      // Check for table not found errors
      if (error.message && error.message.includes('does not exist')) {
        return new ApiError(
          'Database table does not exist. Please restart the server to initialize the database.',
          HTTP_STATUS.INTERNAL_SERVER_ERROR,
          { originalError: error.message, hint: 'The database tables need to be created. Restart the backend server.' }
        );
      }
      return new ApiError('Database error', HTTP_STATUS.INTERNAL_SERVER_ERROR, error.message);
  }
};

module.exports = {
  ApiError,
  ValidationError,
  NotFoundError,
  ConflictError,
  handleDatabaseError,
};
