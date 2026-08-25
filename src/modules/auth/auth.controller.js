const { body } = require("express-validator");
const authService = require("./auth.service");
const { ok, created } = require("../../shared/response");

const registerRules = [
  body("name").trim().notEmpty().withMessage("Name is required"),
  body("email").isEmail().withMessage("Valid email is required"),
  body("password")
    .isLength({ min: 6 })
    .withMessage("Password must be at least 6 characters"),
];

const loginRules = [
  body("email").isEmail().withMessage("Valid email is required"),
  body("password").notEmpty().withMessage("Password is required"),
];

async function register(req, res, next) {
  try {
    const data = await authService.register(req.body, { ip: req.ip });
    return created(res, data);
  } catch (err) {
    next(err);
  }
}

async function login(req, res, next) {
  try {
    const data = await authService.login(req.body, { ip: req.ip });
    return ok(res, data);
  } catch (err) {
    next(err);
  }
}

async function me(req, res, next) {
  try {
    const data = await authService.me(req.user._id);
    return ok(res, data);
  } catch (err) {
    next(err);
  }
}

module.exports = { register, login, me, registerRules, loginRules };
