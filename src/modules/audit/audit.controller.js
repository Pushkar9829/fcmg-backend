const auditService = require("./audit.service");
const { ok } = require("../../shared/response");

async function list(req, res, next) {
  try {
    const data = await auditService.listLogs(req.query);
    return ok(res, data);
  } catch (err) {
    next(err);
  }
}

module.exports = { list };
