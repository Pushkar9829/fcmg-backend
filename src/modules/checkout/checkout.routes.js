const express = require("express");
const { authenticate, authorize } = require("../../middleware/auth");
const { ROLES } = require("../../config/constants");
const controller = require("./checkout.controller");

const router = express.Router();

router.post(
  "/",
  authenticate,
  authorize(ROLES.CUSTOMER, ROLES.ADMIN, ROLES.SUPER_ADMIN),
  controller.checkout
);

module.exports = router;
