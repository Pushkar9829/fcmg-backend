const tallyService = require("./tally.service");
const { ok, created } = require("../../shared/response");

async function sync(req, res, next) {
  try {
    return created(res, await tallyService.sync(req.user, { ip: req.ip }));
  } catch (err) {
    next(err);
  }
}

async function ingest(req, res, next) {
  try {
    return created(res, await tallyService.ingest(req.body, { ip: req.ip }));
  } catch (err) {
    next(err);
  }
}

async function listJobs(req, res, next) {
  try {
    return ok(res, await tallyService.listJobs(req.query));
  } catch (err) {
    next(err);
  }
}

module.exports = { sync, ingest, listJobs };
