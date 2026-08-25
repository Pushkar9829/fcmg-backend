const express = require("express");
const { authenticate, authorize } = require("../../middleware/auth");
const { ADMIN_ROLES, ROLES } = require("../../config/constants");
const controller = require("./coupon.controller");

const adminRouter = express.Router();
adminRouter.use(authenticate, authorize(...ADMIN_ROLES));
adminRouter.get("/", controller.list);
adminRouter.post("/", controller.create);
adminRouter.get("/:id", controller.getById);
adminRouter.put("/:id", controller.update);
adminRouter.delete("/:id", controller.remove);

const publicRouter = express.Router();
publicRouter.post(
  "/validate",
  authenticate,
  authorize(ROLES.CUSTOMER, ROLES.ADMIN, ROLES.SUPER_ADMIN),
  controller.validate
);

module.exports = { adminRouter, publicRouter };
