const cartService = require("./cart.service");
const { ok } = require("../../shared/response");

async function get(req, res, next) {
  try {
    return ok(res, await cartService.getCart(req.user._id));
  } catch (err) {
    next(err);
  }
}

async function add(req, res, next) {
  try {
    return ok(res, await cartService.addItem(req.user._id, req.body));
  } catch (err) {
    next(err);
  }
}

async function update(req, res, next) {
  try {
    return ok(
      res,
      await cartService.updateItem(
        req.user._id,
        req.params.productId,
        req.body.qty
      )
    );
  } catch (err) {
    next(err);
  }
}

async function remove(req, res, next) {
  try {
    return ok(
      res,
      await cartService.removeItem(req.user._id, req.params.productId)
    );
  } catch (err) {
    next(err);
  }
}

async function clear(req, res, next) {
  try {
    return ok(res, await cartService.clearCart(req.user._id));
  } catch (err) {
    next(err);
  }
}

module.exports = { get, add, update, remove, clear };
