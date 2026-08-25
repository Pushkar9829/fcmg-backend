const AppError = require("../shared/AppError");
const { fail } = require("../shared/response");

function notFoundHandler(_req, _res, next) {
  next(new AppError("Route not found", 404));
}

function errorHandler(err, _req, res, _next) {
  if (err.name === "ValidationError") {
    return fail(res, err.message, 400);
  }
  if (err.code === 11000) {
    const field = Object.keys(err.keyPattern || {})[0] || "field";
    return fail(res, `${field} already exists`, 400);
  }
  if (err.name === "CastError") {
    return fail(res, "Invalid id", 400);
  }

  const status = err.statusCode || 500;
  const message =
    err.isOperational || status < 500 ? err.message : "Internal server error";

  if (status >= 500) {
    console.error(err);
  }

  return fail(res, message, status, err.details || null);
}

module.exports = { notFoundHandler, errorHandler };
