const { validationResult } = require("express-validator");
const AppError = require("../shared/AppError");

function validate(req, _res, next) {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return next(
      new AppError("Validation failed", 400, errors.array({ onlyFirstError: true }))
    );
  }
  next();
}

module.exports = { validate };
