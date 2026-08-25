const productService = require("./product.service");
const { ok, created } = require("../../shared/response");

async function adminCreate(req, res, next) {
  try {
    return created(
      res,
      await productService.create(req.body, req.user, { ip: req.ip })
    );
  } catch (err) {
    next(err);
  }
}

async function adminList(req, res, next) {
  try {
    return ok(res, await productService.adminList(req.query));
  } catch (err) {
    next(err);
  }
}

async function adminGet(req, res, next) {
  try {
    return ok(res, await productService.getAdminById(req.params.id));
  } catch (err) {
    next(err);
  }
}

async function adminUpdate(req, res, next) {
  try {
    return ok(
      res,
      await productService.update(req.params.id, req.body, req.user, {
        ip: req.ip,
      })
    );
  } catch (err) {
    next(err);
  }
}

async function adminRemove(req, res, next) {
  try {
    return ok(
      res,
      await productService.remove(req.params.id, req.user, { ip: req.ip })
    );
  } catch (err) {
    next(err);
  }
}

async function customerList(req, res, next) {
  try {
    return ok(res, await productService.customerList(req.query));
  } catch (err) {
    next(err);
  }
}

async function customerGet(req, res, next) {
  try {
    return ok(res, await productService.customerGetById(req.params.id, req.query));
  } catch (err) {
    next(err);
  }
}

module.exports = {
  adminCreate,
  adminList,
  adminGet,
  adminUpdate,
  adminRemove,
  customerList,
  customerGet,
};
