const express = require("express");
const { authenticate, authorize } = require("../../middleware/auth");
const { ADMIN_ROLES } = require("../../config/constants");
const controller = require("./inventory.controller");

const router = express.Router();

router.use(authenticate, authorize(...ADMIN_ROLES));
router.get("/", controller.list);
router.post("/adjust", controller.adjust);

module.exports = router;
