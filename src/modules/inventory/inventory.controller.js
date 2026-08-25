const inventoryService = require("./inventory.service");
const { ok } = require("../../shared/response");

async function list(req, res, next) {
  try {
    return ok(res, await inventoryService.list(req.query));
  } catch (err) {
    next(err);
  }
}

async function adjust(req, res, next) {
  try {
    return ok(
      res,
      await inventoryService.adjust(req.body, req.user, { ip: req.ip })
    );
  } catch (err) {
    next(err);
  }
}

module.exports = { list, adjust };
