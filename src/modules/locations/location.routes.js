const express = require("express");
const { authenticate, authorize } = require("../../middleware/auth");
const { ADMIN_ROLES } = require("../../config/constants");
const controller = require("./location.controller");

const router = express.Router();

router.get("/", controller.list);
router.get("/:id", controller.getById);

router.post("/", authenticate, authorize(...ADMIN_ROLES), controller.create);
router.put("/:id", authenticate, authorize(...ADMIN_ROLES), controller.update);
router.delete(
  "/:id",
  authenticate,
  authorize(...ADMIN_ROLES),
  controller.remove
);

module.exports = router;
