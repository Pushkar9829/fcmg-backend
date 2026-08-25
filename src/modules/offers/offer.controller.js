const offerService = require("./offer.service");
const { ok, created } = require("../../shared/response");

async function create(req, res, next) {
  try {
    return created(
      res,
      await offerService.create(req.body, req.user, { ip: req.ip })
    );
  } catch (err) {
    next(err);
  }
}

async function list(req, res, next) {
  try {
    return ok(res, await offerService.list(req.query));
  } catch (err) {
    next(err);
  }
}

async function getById(req, res, next) {
  try {
    return ok(res, await offerService.getById(req.params.id));
  } catch (err) {
    next(err);
  }
}

async function update(req, res, next) {
  try {
    return ok(
      res,
      await offerService.update(req.params.id, req.body, req.user, {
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
      await offerService.remove(req.params.id, req.user, { ip: req.ip })
    );
  } catch (err) {
    next(err);
  }
}

async function listActive(req, res, next) {
  try {
    return ok(res, await offerService.listActive());
  } catch (err) {
    next(err);
  }
}

module.exports = { create, list, getById, update, remove, listActive };
