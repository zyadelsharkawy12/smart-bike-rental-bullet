const jwt = require('jsonwebtoken');

function authenticate(req, res, next) {
  const authorizationHeader = req.headers.authorization;
  const match = typeof authorizationHeader === 'string'
    ? authorizationHeader.trim().match(/^Bearer\s+(\S+)$/i)
    : null;

  if (!match) {
    return res.status(401).json({ message: 'Authentication required' });
  }

  const secret = process.env.JWT_SECRET;
  if (!secret) {
    return next(new Error('JWT_SECRET environment variable is not configured'));
  }

  let user;
  try {
    user = jwt.verify(match[1], secret);
  } catch (error) {
    return res.status(401).json({ message: 'Invalid or expired token' });
  }

  if (!user || typeof user !== 'object' || Array.isArray(user)) {
    return res.status(401).json({ message: 'Invalid or expired token' });
  }

  req.user = user;
  return next();
}

function authorize(...roles) {
  return function authorizationMiddleware(req, res, next) {
    if (!req.user) {
      return res.status(401).json({ message: 'Authentication required' });
    }

    if (!roles.includes(req.user.role)) {
      return res.status(403).json({ message: 'Forbidden' });
    }

    return next();
  };
}

module.exports = { authenticate, authorize };