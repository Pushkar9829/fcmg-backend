const warehouseService = require("./warehouse.service");
const { ok, created } = require("../../shared/response");

async function create(req, res, next) {
  try {
    return created(
      res,
      await warehouseService.create(req.body, req.user, { ip: req.ip })
    );
  } catch (err) {
    next(err);
  }
}

async function list(req, res, next) {
  try {
    return ok(res, await warehouseService.list(req.query));
  } catch (err) {
    next(err);
  }
}

async function getById(req, res, next) {
  try {
    return ok(res, await warehouseService.getById(req.params.id));
  } catch (err) {
    next(err);
  }
}

async function update(req, res, next) {
  try {
    return ok(
      res,
      await warehouseService.update(req.params.id, req.body, req.user, {
        ip: req.ip,
      })
    );
  } catch (err) {
    next(err);
  }
}

async function remove(req, res, next) {
  try {
    return ok(
      res,
      await warehouseService.remove(req.params.id, req.user, { ip: req.ip })
    );
  } catch (err) {
    next(err);
  }
}

module.exports = { create, list, getById, update, remove };
