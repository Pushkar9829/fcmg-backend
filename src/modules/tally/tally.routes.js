const express = require("express");
const { authenticate, authorize } = require("../../middleware/auth");
const { requireTallyApiKey } = require("../../middleware/tallyApiKey");
const { ROLES } = require("../../config/constants");
const controller = require("./tally.controller");

const router = express.Router();

// Client agent (API key) — no JWT
router.post("/ingest", requireTallyApiKey, controller.ingest);
router.get("/claim", requireTallyApiKey, controller.claim);
router.post("/jobs/:id/fail", requireTallyApiKey, controller.fail);

// Super admin UI
router.use(authenticate, authorize(ROLES.SUPER_ADMIN));
router.post("/sync", controller.sync); // creates pending job for agent
router.get("/jobs", controller.listJobs);
router.get("/stock-items", controller.listStockItems);

module.exports = router;
