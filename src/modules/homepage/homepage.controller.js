const homepageService = require("./homepage.service");
const { ok } = require("../../shared/response");

async function getPublic(req, res, next) {
  try {
    return ok(res, await homepageService.getPublic());
  } catch (err) {
    next(err);
  }
}

async function getAdmin(req, res, next) {
  try {
    return ok(res, await homepageService.getAdmin());
  } catch (err) {
    next(err);
  }
}

async function update(req, res, next) {
  try {
    return ok(
      res,
      await homepageService.update(req.body, req.user, { ip: req.ip })
    );
  } catch (err) {
    next(err);
  }
}

module.exports = { getPublic, getAdmin, update };
