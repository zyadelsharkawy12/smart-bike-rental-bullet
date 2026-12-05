
const jwt = require('jsonwebtoken');

function authenticate(req, res, next) {
  const authorizationHeader = req.headers.authorization;

  const match = typeof authorizationHeader === 'string'
    ? authorizationHeader.trim().match(/^Bearer\s+(\S+)$/i)
    : null;

  if (!match) {
    return res.status(401).json({
      success: false,
      message: 'Authentication required'
    });
  }

  const secret = process.env.JWT_SECRET;

  if (!secret) {
    return next(new Error('JWT_SECRET environment variable is not configured'));
  }

  try {
    const decoded = jwt.verify(match[1], secret);

    if (
      !decoded ||
      typeof decoded !== 'object' ||
      Array.isArray(decoded) ||
      !decoded.user_id ||
      !['rider', 'admin', 'company'].includes(decoded.role)
    ) {
      return res.status(401).json({
        success: false,
        message: 'Invalid or expired token'
      });
    }

    req.user = decoded;
    return next();

  } catch (error) {
    return res.status(401).json({
      success: false,
      message: 'Invalid or expired token'
    });
  }
}

function authorize(...allowedRoles) {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: 'Authentication required'
      });
    }

    if (!allowedRoles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: 'Forbidden. You do not have permission.'
      });
    }

    return next();
  };
}

module.exports = {
  authenticate,
  authorize
};
