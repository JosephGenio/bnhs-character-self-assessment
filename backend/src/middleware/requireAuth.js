const jwt = require('../utils/jwt');
const AppError = require('../utils/AppError');

function requireAuth(req, res, next) {
  const header = req.headers.authorization || '';
  const [scheme, token] = header.split(' ');

  if (scheme !== 'Bearer' || !token) {
    return next(new AppError(401, 'Missing or malformed Authorization header'));
  }

  try {
    const payload = jwt.verify(token);
    req.admin = { id: payload.sub, email: payload.email };
    next();
  } catch (err) {
    next(new AppError(401, 'Invalid or expired token'));
  }
}

module.exports = requireAuth;
