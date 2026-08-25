const express = require("express");
const { authenticate, authorize } = require("../../middleware/auth");
const { ADMIN_ROLES } = require("../../config/constants");
const controller = require("./homepage.controller");

const publicRouter = express.Router();
publicRouter.get("/", controller.getPublic);

const adminRouter = express.Router();
adminRouter.use(authenticate, authorize(...ADMIN_ROLES));
adminRouter.get("/", controller.getAdmin);
adminRouter.put("/", controller.update);

module.exports = { publicRouter, adminRouter };
