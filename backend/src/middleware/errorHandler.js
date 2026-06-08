const { sendError } = require('../utils/response');

const errorHandler = (err, req, res, next) => {
  let error = { ...err };
  error.message = err.message;

  // Log to console for dev
  if (process.env.NODE_ENV !== 'production') {
    console.error(err);
  }

  // Mongoose bad ObjectId
  if (err.name === 'CastError') {
    const message = `Resource not found with id of ${err.value}`;
    return sendError(res, message, 404);
  }

  // Mongoose duplicate key (e.g. email already exists)
  if (err.code === 11000) {
    const message = 'Duplicate field value entered. A record with this email already exists.';
    return sendError(res, message, 409);
  }

  // Mongoose validation error
  if (err.name === 'ValidationError') {
    const message = Object.values(err.errors).map(val => val.message).join(', ');
    return sendError(res, message, 400);
  }

  // Multer errors
  if (err.code === 'LIMIT_FILE_SIZE') {
    return sendError(res, 'File size limit exceeded. Max limit is 5MB.', 400);
  }
  
  if (err.message && err.message.includes('Only PDF files are allowed')) {
    return sendError(res, err.message, 400);
  }

  // Default to 500 server error
  return sendError(
    res,
    error.message || 'Server Error',
    error.statusCode || 500
  );
};

module.exports = errorHandler;
