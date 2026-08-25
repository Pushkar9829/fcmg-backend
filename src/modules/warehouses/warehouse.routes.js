const express = require("express");
const { authenticate, authorize } = require("../../middleware/auth");
const { ADMIN_ROLES } = require("../../config/constants");
const controller = require("./warehouse.controller");

const router = express.Router();

router.use(authenticate, authorize(...ADMIN_ROLES));
router.get("/", controller.list);
router.post("/", controller.create);
router.get("/:id", controller.getById);
router.put("/:id", controller.update);
router.delete("/:id", controller.remove);

module.exports = router;
