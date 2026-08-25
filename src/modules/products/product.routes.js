const express = require("express");
const { authenticate, authorize } = require("../../middleware/auth");
const { ADMIN_ROLES } = require("../../config/constants");
const controller = require("./product.controller");

const adminRouter = express.Router();
adminRouter.use(authenticate, authorize(...ADMIN_ROLES));
adminRouter.get("/", controller.adminList);
adminRouter.post("/", controller.adminCreate);
adminRouter.get("/:id", controller.adminGet);
adminRouter.put("/:id", controller.adminUpdate);
adminRouter.delete("/:id", controller.adminRemove);

const publicRouter = express.Router();
publicRouter.get("/", controller.customerList);
publicRouter.get("/:id", controller.customerGet);

module.exports = { adminRouter, publicRouter };
