const express = require("express");
const { authenticate, authorize } = require("../../middleware/auth");
const { requireTallyApiKey } = require("../../middleware/tallyApiKey");
const { ROLES } = require("../../config/constants");
const controller = require("./tally.controller");

const router = express.Router();

// Client agent pushes stock items with API key (no JWT)
router.post("/ingest", requireTallyApiKey, controller.ingest);

router.use(authenticate, authorize(ROLES.SUPER_ADMIN));
router.post("/sync", controller.sync);
router.get("/jobs", controller.listJobs);

module.exports = router;
