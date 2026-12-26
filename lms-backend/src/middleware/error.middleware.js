const AppError = require('../shared/errors/AppError');
const translateMessage = require('../shared/albanian-message');

const errorMiddleware = (err, req, res, next) => {
  if (res.headersSent) {
    return next(err);
  }

  const isAppError = err instanceof AppError;
  const hasSafeStatusCode =
    Number.isInteger(err.statusCode) &&
    err.statusCode >= 400 &&
    err.statusCode <= 599;
  const isOperationalError = isAppError || hasSafeStatusCode;
  const statusCode = hasSafeStatusCode ? err.statusCode : 500;
  const message = isOperationalError ? err.message : 'Internal server error';

  if (!isOperationalError) {
    console.error('UNHANDLED ERROR:', {
      message: err.message,
      stack: err.stack,
      method: req.method,
      url: req.originalUrl,
    });
  }

  return res.status(statusCode).json({
    success: false,
    message: translateMessage(message),
    ...(err.errors ? { errors: err.errors } : {}),
    ...(process.env.NODE_ENV === 'development' && !isOperationalError
      ? { stack: err.stack }
      : {}),
  });
};

module.exports = errorMiddleware;
