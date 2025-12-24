const { HTTP_STATUS } = require('./constants');

/**
 * Send success response
 */
const sendSuccess = (res, message, data = null, statusCode = HTTP_STATUS.OK) => {
  const response = {
    status: 'OK',
    message,
  };

  if (data !== null) {
    response.data = data;
  }

  return res.status(statusCode).json(response);
};

/**
 * Send error response
 */
const sendError = (res, message, statusCode = HTTP_STATUS.INTERNAL_SERVER_ERROR, details = null) => {
  const response = {
    status: 'ERROR',
    message,
  };

  if (details) {
    response.details = details;
  }

  return res.status(statusCode).json(response);
};

/**
 * Send paginated response
 */
const sendPaginated = (res, data, total, page, limit) => {
  return res.status(HTTP_STATUS.OK).json({
    status: 'OK',
    data,
    pagination: {
      total,
      page,
      limit,
      pages: Math.ceil(total / limit),
    },
  });
};

/**
 * Send created response (201)
 */
const sendCreated = (res, message, data) => {
  return sendSuccess(res, message, data, HTTP_STATUS.CREATED);
};

module.exports = {
  sendSuccess,
  sendError,
  sendPaginated,
  sendCreated,
};
