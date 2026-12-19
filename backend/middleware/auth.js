const jwt = require('jsonwebtoken');

/**
 * Verifies the Bearer JWT from the Authorization header.
 * Returns 401 when the token is missing and 403 when invalid or expired.
 */
const authenticateToken = (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader) {
      return res.status(401).json({
        success: false,
        message: 'Access denied. Authorization header is missing.'
      });
    }

    const parts = authHeader.split(' ');
    if (parts.length !== 2 || parts[0] !== 'Bearer' || !parts[1].trim()) {
      return res.status(401).json({
        success: false,
        message: 'Access denied. Token is missing or malformed (expected Bearer <token>).'
      });
    }

    const token = parts[1].trim();
    const secret = process.env.JWT_SECRET;

    if (!secret) {
      return res.status(500).json({
        success: false,
        message: 'Server configuration error: JWT_SECRET is not set.'
      });
    }

    jwt.verify(token, secret, (err, decoded) => {
      if (err) {
        const message =
          err.name === 'TokenExpiredError'
            ? 'Access forbidden. Token has expired.'
            : 'Access forbidden. Invalid token.';
        return res.status(403).json({
          success: false,
          message
        });
      }

      req.user = decoded;
      return next();
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: 'Authentication error occurred.'
    });
  }
};

module.exports = authenticateToken;
