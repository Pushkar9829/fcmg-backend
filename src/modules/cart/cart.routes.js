const express = require("express");
const { authenticate, authorize } = require("../../middleware/auth");
const { ROLES } = require("../../config/constants");
const controller = require("./cart.controller");

const router = express.Router();

router.use(authenticate, authorize(ROLES.CUSTOMER, ROLES.ADMIN, ROLES.SUPER_ADMIN));
router.get("/", controller.get);
router.post("/items", controller.add);
router.put("/items/:productId", controller.update);
router.delete("/items/:productId", controller.remove);
router.delete("/", controller.clear);

module.exports = router;
