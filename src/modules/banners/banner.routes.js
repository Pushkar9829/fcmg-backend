const express = require("express");
const { authenticate, authorize } = require("../../middleware/auth");
const { ADMIN_ROLES } = require("../../config/constants");
const controller = require("./banner.controller");

const adminRouter = express.Router();
adminRouter.use(authenticate, authorize(...ADMIN_ROLES));
adminRouter.get("/", controller.list);
adminRouter.post("/", controller.create);
adminRouter.get("/:id", controller.getById);
adminRouter.put("/:id", controller.update);
adminRouter.delete("/:id", controller.remove);

const publicRouter = express.Router();
publicRouter.get("/", controller.listPublic);

module.exports = { adminRouter, publicRouter };
