const { tallyIngestApiKey } = require("../config/env");
const AppError = require("../shared/AppError");

function requireTallyApiKey(req, _res, next) {
  const key =
    req.headers["x-tally-api-key"] ||
    req.headers["x-api-key"] ||
    req.query.apiKey;
  if (!key || key !== tallyIngestApiKey) {
    return next(new AppError("Invalid Tally API key", 401));
  }
  next();
}

module.exports = { requireTallyApiKey };
