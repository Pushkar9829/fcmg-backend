const express = require("express");
const { authenticate, authorize } = require("../../middleware/auth");
const { ADMIN_ROLES, ROLES } = require("../../config/constants");
const controller = require("./order.controller");

const customerRouter = express.Router();
customerRouter.use(
  authenticate,
  authorize(ROLES.CUSTOMER, ROLES.ADMIN, ROLES.SUPER_ADMIN)
);
customerRouter.get("/", controller.listMine);
customerRouter.get("/:id", controller.getMine);

const adminRouter = express.Router();
adminRouter.use(authenticate, authorize(...ADMIN_ROLES));
adminRouter.get("/", controller.adminList);
adminRouter.get("/:id", controller.adminGet);
adminRouter.patch("/:id/status", controller.updateStatus);

module.exports = { customerRouter, adminRouter };
