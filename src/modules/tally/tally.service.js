const tallyAdapter = require("./tally.adapter");
const tallyRepository = require("./tally.repository");
const companyRepository = require("../companies/company.repository");
const productRepository = require("../products/product.repository");
const auditService = require("../audit/audit.service");
const AppError = require("../../shared/AppError");
const { getPagination } = require("../../shared/pagination");
const { PRODUCT_CATEGORIES } = require("../../config/constants");

function normalizeItem(raw, defaults = {}) {
  const companyCode = (
    raw.companyCode ||
    defaults.companyCode ||
    ""
  )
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

async function upsertItems(items, { actorId = null, ip, source = "sync" } = {}) {
  const job = await tallyRepository.create({
    status: "running",
    startedBy: actorId || undefined,
    startedAt: new Date(),
    syncErrors: [],
  });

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
    });

    await auditService.log({
      actorId: actorId || undefined,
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

async function sync(actor, meta = {}) {
  const items = await tallyAdapter.fetchProducts();
  return upsertItems(items, {
    actorId: actor._id,
    ip: meta.ip,
    source: "sync",
  });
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

  return upsertItems(normalized, {
    actorId: null,
    ip: meta.ip,
    source: "ingest",
  });
}

async function listJobs(query = {}) {
  const { page, limit, skip } = getPagination(query);
  const { items, total } = await tallyRepository.list({ skip, limit });
  return { items, total, page, limit };
}

module.exports = { sync, ingest, listJobs, normalizeItem };
