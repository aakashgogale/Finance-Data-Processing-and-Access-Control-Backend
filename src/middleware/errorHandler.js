const ApiError = require('../utils/apiError');

function notFound(req, res, next) {
  next(new ApiError(404, `Route ${req.originalUrl} not found`));
}

function errorHandler(err, req, res, next) {
  const status = err.statusCode || 500;
  const message = err.message || 'Something went wrong';
  const payload = {
    success: false,
    message,
  };
  if (err.details && Object.keys(err.details).length) {
    payload.details = err.details;
  }
  if (process.env.NODE_ENV === 'development' || process.env.DEBUG_ERRORS === 'true') {
    payload.stack = err.stack;
  }
  res.status(status).json(payload);
}

module.exports = { notFound, errorHandler };
