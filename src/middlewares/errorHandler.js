const { sendError } = require('../utils/response');
const { handleDatabaseError, ApiError } = require('../utils/errors');
const { HTTP_STATUS } = require('../utils/constants');

const errorHandler = (err, req, res, next) => {
  console.error('❌ Error:', err.message);

  // Handle custom API errors
  if (err instanceof ApiError) {
    return sendError(res, err.message, err.statusCode, err.details);
  }

  // Handle database errors
  if (err.code && err.code.length === 5) {
    const apiError = handleDatabaseError(err);
    return sendError(res, apiError.message, apiError.statusCode, apiError.details);
  }

  // Default error
  sendError(res, 'Internal server error', HTTP_STATUS.INTERNAL_SERVER_ERROR);
};

module.exports = errorHandler;
