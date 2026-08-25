const jwt = require("jsonwebtoken");
const { jwtSecret } = require("../config/env");
const AppError = require("../shared/AppError");
const userRepository = require("../modules/users/user.repository");

async function authenticate(req, _res, next) {
  try {
    const header = req.headers.authorization;
    if (!header || !header.startsWith("Bearer ")) {
      throw new AppError("Authentication required", 401);
    }
    const token = header.slice(7);
    const payload = jwt.verify(token, jwtSecret);
    const user = await userRepository.findById(payload.sub);
    if (!user || !user.isActive) {
      throw new AppError("Invalid or inactive user", 401);
    }
    req.user = user;
    next();
  } catch (err) {
    if (err.name === "JsonWebTokenError" || err.name === "TokenExpiredError") {
      return next(new AppError("Invalid or expired token", 401));
    }
    next(err);
  }
}

function optionalAuth(req, _res, next) {
  const header = req.headers.authorization;
  if (!header || !header.startsWith("Bearer ")) {
    return next();
  }
  return authenticate(req, _res, next);
}

function authorize(...roles) {
  return (req, _res, next) => {
    if (!req.user) {
      return next(new AppError("Authentication required", 401));
    }
    if (!roles.includes(req.user.role)) {
      return next(new AppError("Forbidden", 403));
    }
    next();
  };
}

module.exports = { authenticate, optionalAuth, authorize };
