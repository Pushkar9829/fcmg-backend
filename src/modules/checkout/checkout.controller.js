const checkoutService = require("./checkout.service");
const { created } = require("../../shared/response");

async function checkout(req, res, next) {
  try {
    const data = await checkoutService.checkout(
      req.user._id,
      req.body,
      req.user,
      { ip: req.ip }
    );
    return created(res, data);
  } catch (err) {
    next(err);
  }
}

module.exports = { checkout };
