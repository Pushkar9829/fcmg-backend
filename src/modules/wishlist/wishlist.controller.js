const wishlistService = require("./wishlist.service");
const { ok } = require("../../shared/response");

async function get(req, res, next) {
  try {
    return ok(res, await wishlistService.get(req.user._id));
  } catch (err) {
    next(err);
  }
}

async function add(req, res, next) {
  try {
    return ok(res, await wishlistService.add(req.user._id, req.body.productId));
  } catch (err) {
    next(err);
  }
}

async function remove(req, res, next) {
  try {
    return ok(
      res,
      await wishlistService.remove(req.user._id, req.params.productId)
    );
  } catch (err) {
    next(err);
  }
}

module.exports = { get, add, remove };
