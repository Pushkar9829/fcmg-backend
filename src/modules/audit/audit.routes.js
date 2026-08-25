const express = require("express");
const { authenticate, authorize } = require("../../middleware/auth");
const { ADMIN_ROLES } = require("../../config/constants");
const controller = require("./audit.controller");

const router = express.Router();

router.get("/", authenticate, authorize(...ADMIN_ROLES), controller.list);

module.exports = router;
