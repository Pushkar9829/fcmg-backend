const companyService = require("./company.service");
const { ok, created } = require("../../shared/response");

async function create(req, res, next) {
  try {
    const data = await companyService.create(req.body, req.user, { ip: req.ip });
    return created(res, data);
  } catch (err) {
    next(err);
  }
}

async function list(req, res, next) {
  try {
    return ok(res, await companyService.list(req.query));
  } catch (err) {
    next(err);
  }
}

async function getById(req, res, next) {
  try {
    return ok(res, await companyService.getById(req.params.id));
  } catch (err) {
    next(err);
  }
}

async function update(req, res, next) {
  try {
    const data = await companyService.update(req.params.id, req.body, req.user, {
      ip: req.ip,
    });
    return ok(res, data);
  } catch (err) {
    next(err);
  }
}

async function remove(req, res, next) {
  try {
    const data = await companyService.remove(req.params.id, req.user, {
      ip: req.ip,
    });
    return ok(res, data);
  } catch (err) {
    next(err);
  }
}

module.exports = { create, list, getById, update, remove };
