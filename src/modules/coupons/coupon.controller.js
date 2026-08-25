const couponService = require("./coupon.service");
const { ok, created } = require("../../shared/response");

async function create(req, res, next) {
  try {
    return created(
      res,
      await couponService.create(req.body, req.user, { ip: req.ip })
    );
  } catch (err) {
    next(err);
  }
}

async function list(req, res, next) {
  try {
    return ok(res, await couponService.list(req.query));
  } catch (err) {
    next(err);
  }
}

async function getById(req, res, next) {
  try {
    return ok(res, await couponService.getById(req.params.id));
  } catch (err) {
    next(err);
  }
}

async function update(req, res, next) {
  try {
    return ok(
      res,
      await couponService.update(req.params.id, req.body, req.user, {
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
      await couponService.remove(req.params.id, req.user, { ip: req.ip })
    );
  } catch (err) {
    next(err);
  }
}

async function validate(req, res, next) {
  try {
    return ok(
      res,
      await couponService.validateCoupon(req.body.code, Number(req.body.subtotal || 0))
    );
  } catch (err) {
    next(err);
  }
}

module.exports = { create, list, getById, update, remove, validate };
