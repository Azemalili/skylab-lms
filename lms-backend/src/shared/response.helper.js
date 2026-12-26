const translateMessage = require('./albanian-message');

const success = (res, data = null, message = 'Success', code = 200) => {
  return res.status(code).json({
    success: true,
    message: translateMessage(message),
    data,
  });
};

const error = (res, message = 'Error', code = 400, errors = null) => {
  return res.status(code).json({
    success: false,
    message: translateMessage(message),
    ...(errors ? { errors } : {}),
  });
};

const unauthorized = (res, message = 'Unauthorized') =>
  error(res, message, 401);

const forbidden = (res, message = 'Forbidden') =>
  error(res, message, 403);

const notFound = (res, message = 'Not found') =>
  error(res, message, 404);

module.exports = {
  success,
  error,
  unauthorized,
  forbidden,
  notFound,
};
