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

async function claim(req, res, next) {
  try {
    const job = await tallyService.claimNext({ ip: req.ip });
    return ok(res, job);
  } catch (err) {
    next(err);
  }
}

async function fail(req, res, next) {
  try {
    return ok(
      res,
      await tallyService.failJob(req.params.id, req.body?.message)
    );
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

async function listStockItems(req, res, next) {
  try {
    return ok(res, await tallyService.listStockItems(req.query));
  } catch (err) {
    next(err);
  }
}

module.exports = { sync, ingest, claim, fail, listJobs, listStockItems };
