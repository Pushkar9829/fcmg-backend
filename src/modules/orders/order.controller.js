const orderService = require("./order.service");
const { ok } = require("../../shared/response");

async function listMine(req, res, next) {
  try {
    return ok(res, await orderService.listMine(req.user._id, req.query));
  } catch (err) {
    next(err);
  }
}

async function getMine(req, res, next) {
  try {
    return ok(res, await orderService.getMine(req.user._id, req.params.id));
  } catch (err) {
    next(err);
  }
}

async function adminList(req, res, next) {
  try {
    return ok(res, await orderService.adminList(req.query));
  } catch (err) {
    next(err);
  }
}

async function adminGet(req, res, next) {
  try {
    return ok(res, await orderService.adminGet(req.params.id));
  } catch (err) {
    next(err);
  }
}

async function updateStatus(req, res, next) {
  try {
    return ok(
      res,
      await orderService.updateStatus(
        req.params.id,
        req.body.status,
        req.user,
        { ip: req.ip }
      )
    );
  } catch (err) {
    next(err);
  }
}

module.exports = { listMine, getMine, adminList, adminGet, updateStatus };
