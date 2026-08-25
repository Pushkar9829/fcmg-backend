const tallyAdapter = require("./tally.adapter");
const tallyRepository = require("./tally.repository");
const companyRepository = require("../companies/company.repository");
const productRepository = require("../products/product.repository");
const auditService = require("../audit/audit.service");
const AppError = require("../../shared/AppError");
const { getPagination } = require("../../shared/pagination");
const { PRODUCT_CATEGORIES } = require("../../config/constants");

function normalizeItem(raw, defaults = {}) {
  const companyCode = (raw.companyCode || defaults.companyCode || "")
    .toString()
    .trim()
    .toUpperCase();
  const companyName =
    raw.companyName || defaults.companyName || companyCode || "Unknown";
  const name = (raw.name || "").toString().trim();
  let sku = (raw.sku || raw.partNo || raw.alias || "")
    .toString()
    .trim()
    .toUpperCase();
  if (!sku && name) {
    sku = name
      .toUpperCase()
      .replace(/[^A-Z0-9]+/g, "-")
      .replace(/^-|-$/g, "")
      .slice(0, 40);
  }
  const basePrice = Number(raw.basePrice ?? raw.rate ?? raw.price ?? 0);
  const mrp = Number(raw.mrp ?? basePrice);
  let category = raw.category || "Other";
  if (!PRODUCT_CATEGORIES.includes(category)) category = "Other";

  return {
    tallyItemId: raw.tallyItemId ? String(raw.tallyItemId) : sku,
    sku,
    name,
    brand: (raw.brand || companyName || "Unknown").toString().trim(),
    category,
    basePrice: Number.isFinite(basePrice) ? basePrice : 0,
    mrp: Number.isFinite(mrp) ? mrp : 0,
    unit: (raw.unit || "pcs").toString().trim() || "pcs",
    companyCode,
    companyName,
  };
}

async function upsertItemsIntoJob(
  job,
  items,
  { actorId = null, ip, source = "sync" } = {}
) {
  const syncErrors = [];
  let companiesUpserted = 0;
  let productsUpserted = 0;
  const seenCompanies = new Set();

  try {
    for (const raw of items) {
      const item = normalizeItem(raw);
      try {
        if (!item.sku || !item.name) {
          throw new Error("sku and name are required");
        }
        if (!item.companyCode) {
          throw new Error("companyCode is required");
        }

        if (!seenCompanies.has(item.companyCode)) {
          await companyRepository.upsertByCode(item.companyCode, {
            name: item.companyName,
            status: "active",
          });
          seenCompanies.add(item.companyCode);
          companiesUpserted += 1;
        }

        const company = await companyRepository.findByCode(item.companyCode);
        await productRepository.upsertBySku(item.sku, {
          name: item.name,
          brand: item.brand,
          category: item.category,
          basePrice: item.basePrice,
          mrp: item.mrp,
          unit: item.unit,
          companyId: company._id,
          tallyItemId: item.tallyItemId,
          isActive: true,
        });
        productsUpserted += 1;
      } catch (err) {
        syncErrors.push(`${item.sku || item.tallyItemId || "?"}: ${err.message}`);
      }
    }

    const updated = await tallyRepository.updateById(job._id, {
      status: syncErrors.length && !productsUpserted ? "failed" : "completed",
      summary: { companiesUpserted, productsUpserted },
      syncErrors,
      finishedAt: new Date(),
      startedAt: job.startedAt || new Date(),
    });

    await auditService.log({
      actorId: actorId || job.startedBy || undefined,
      action: source === "ingest" ? "TALLY_INGEST" : "TALLY_SYNC",
      entity: "TallySyncJob",
      entityId: job._id,
      after: updated.toObject(),
      ip,
      meta: { source, itemCount: items.length },
    });

    return updated;
  } catch (err) {
    await tallyRepository.updateById(job._id, {
      status: "failed",
      syncErrors: [err.message],
      finishedAt: new Date(),
    });
    throw err;
  }
}

/** Admin clicks Sync → create pending job for client agent (no auto pull). */
async function requestSync(actor, meta = {}) {
  const job = await tallyRepository.create({
    status: "pending",
    startedBy: actor._id,
    syncErrors: [],
  });

  await auditService.log({
    actorId: actor._id,
    action: "TALLY_SYNC_REQUESTED",
    entity: "TallySyncJob",
    entityId: job._id,
    after: { status: "pending" },
    ip: meta.ip,
  });

  return job;
}

/** Optional: run stub adapter immediately (dev only). */
async function syncStub(actor, meta = {}) {
  const job = await tallyRepository.create({
    status: "running",
    startedBy: actor._id,
    startedAt: new Date(),
    syncErrors: [],
  });
  const items = await tallyAdapter.fetchProducts();
  return upsertItemsIntoJob(job, items, {
    actorId: actor._id,
    ip: meta.ip,
    source: "stub",
  });
}

async function sync(actor, meta = {}) {
  // Default admin Sync = request client agent (does not sync until agent runs)
  return requestSync(actor, meta);
}

async function claimNext(_meta = {}) {
  const job = await tallyRepository.claimNextPending();
  if (!job) return null;
  return {
    id: job._id,
    status: job.status,
    companyHint: null,
    createdAt: job.createdAt,
  };
}

async function ingest(payload, meta = {}) {
  const items = Array.isArray(payload)
    ? payload
    : Array.isArray(payload.items)
      ? payload.items
      : null;
  if (!items || !items.length) {
    throw new AppError("items array is required", 400);
  }

  const defaults = {
    companyCode: payload.companyCode,
    companyName: payload.companyName,
  };

  const normalized = items.map((item) =>
    normalizeItem(
      {
        ...item,
        companyCode: item.companyCode || defaults.companyCode,
        companyName: item.companyName || defaults.companyName,
      },
      defaults
    )
  );

  let job = null;
  if (payload.jobId) {
    job = await tallyRepository.findById(payload.jobId);
    if (!job) throw new AppError("Sync job not found", 404);
    if (job.status === "pending") {
      job = await tallyRepository.updateById(job._id, {
        status: "running",
        startedAt: new Date(),
      });
    }
  } else {
    job = await tallyRepository.create({
      status: "running",
      startedAt: new Date(),
      syncErrors: [],
    });
  }

  return upsertItemsIntoJob(job, normalized, {
    actorId: job.startedBy || null,
    ip: meta.ip,
    source: "ingest",
  });
}

async function failJob(jobId, message) {
  const job = await tallyRepository.findById(jobId);
  if (!job) throw new AppError("Sync job not found", 404);
  return tallyRepository.updateById(jobId, {
    status: "failed",
    syncErrors: [message || "Agent failed"],
    finishedAt: new Date(),
  });
}

async function listJobs(query = {}) {
  const { page, limit, skip } = getPagination(query);
  const { items, total } = await tallyRepository.list({ skip, limit });
  return { items, total, page, limit };
}

/** Synced catalog rows that came from Tally (have tallyItemId). */
async function listStockItems(query = {}) {
  const page = Math.max(1, parseInt(query.page, 10) || 1);
  const limit = Math.min(500, Math.max(1, parseInt(query.limit, 10) || 100));
  const skip = (page - 1) * limit;
  const filter = { tallyItemId: { $nin: [null, ""] } };
  if (query.search) {
    filter.$or = [
      { name: { $regex: query.search, $options: "i" } },
      { brand: { $regex: query.search, $options: "i" } },
      { sku: { $regex: query.search, $options: "i" } },
    ];
  }
  const { items, total } = await productRepository.list(filter, {
    skip,
    limit,
    populateAdmin: true,
  });
  const { toAdminProduct } = require("../products/product.dto");
  return {
    items: items.map(toAdminProduct),
    total,
    page,
    limit,
  };
}

module.exports = {
  sync,
  syncStub,
  requestSync,
  claimNext,
  ingest,
  failJob,
  listJobs,
  listStockItems,
  normalizeItem,
};
