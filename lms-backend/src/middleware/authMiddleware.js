// src/middleware/authMiddleware.js
const { getUser } = require('../api/v1/auth/auth.utils');

const authMiddleware = async (req, res, next) => {
  try {
    const user = await getUser(req);

    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Ju lutemi hyni për të përdorur këtë burim.',
      });
    }

    req.user = user;
    next();
  } catch (error) {
    next(error);
  }
};

module.exports = authMiddleware;