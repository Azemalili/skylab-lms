const rateLimit = require('express-rate-limit');
const isDevelopment = process.env.NODE_ENV === 'development';

const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 200,
  skip: () => isDevelopment,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: 'Shumë kërkesa nga kjo adresë IP. Ju lutemi provoni përsëri më vonë.',
  },
});

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 20,
  skip: (req) => isDevelopment || (req.method === 'GET' && req.path === '/me'),
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: 'Shumë përpjekje për hyrje. Ju lutemi provoni përsëri më vonë.',
  },
});

module.exports = {
  apiLimiter,
  authLimiter,
};
