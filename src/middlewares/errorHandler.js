const { sendError } = require('../utils/response');
const { handleDatabaseError, ApiError } = require('../utils/errors');
const { HTTP_STATUS } = require('../utils/constants');

const errorHandler = (err, req, res, next) => {
  console.error('❌ Error:', err.message);
  console.error('❌ Error stack:', err.stack);
  if (err.code) {
    console.error('❌ Error code:', err.code);
  }
  if (err.detail) {
    console.error('❌ Error detail:', err.detail);
  }

  // Handle custom API errors
  if (err instanceof ApiError) {
    return sendError(res, err.message, err.statusCode, err.details);
  }

  // Handle database errors (PostgreSQL error codes are 5 characters)
  if (err.code && (err.code.length === 5 || err.code.startsWith('42') || err.code.startsWith('3D'))) {
    const apiError = handleDatabaseError(err);
    return sendError(res, apiError.message, apiError.statusCode, apiError.details);
  }

  // Check for common database errors - table doesn't exist
  if (err.message && (
    (err.message.includes('relation') || err.message.includes('table')) && 
    err.message.includes('does not exist')
  )) {
    return sendError(res, 
      'Database table does not exist. Please restart the server to initialize the database.', 
      HTTP_STATUS.INTERNAL_SERVER_ERROR, 
      {
        hint: 'The database tables need to be created. Please restart the backend server.',
        error: process.env.NODE_ENV === 'development' ? err.message : undefined,
        code: err.code
      }
    );
  }

  // Default error - include more details in development
  const errorMessage = process.env.NODE_ENV === 'production' 
    ? 'Internal server error' 
    : err.message || 'Internal server error';
  
  sendError(res, errorMessage, HTTP_STATUS.INTERNAL_SERVER_ERROR, {
    error: process.env.NODE_ENV === 'development' ? err.message : undefined,
    stack: process.env.NODE_ENV === 'development' ? err.stack : undefined
  });
};

module.exports = errorHandler;
