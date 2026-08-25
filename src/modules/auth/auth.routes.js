const express = require("express");
const { validate } = require("../../middleware/validate");
const { authenticate } = require("../../middleware/auth");
const controller = require("./auth.controller");

const router = express.Router();

router.post("/register", controller.registerRules, validate, controller.register);
router.post("/login", controller.loginRules, validate, controller.login);
router.get("/me", authenticate, controller.me);

module.exports = router;
