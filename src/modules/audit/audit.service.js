const auditRepository = require("./audit.repository");
const { getPagination } = require("../../shared/pagination");

async function log({
  actorId,
  action,
  entity,
  entityId,
  before,
  after,
  ip,
  meta,
}) {
  try {
    return await auditRepository.create({
      actorId,
      action,
      entity,
      entityId: entityId != null ? String(entityId) : undefined,
      before,
      after,
      ip,
      meta,
    });
  } catch (err) {
    console.error("Audit log failed:", err.message);
    return null;
  }
}

async function listLogs(query = {}) {
  const { page, limit, skip } = getPagination(query);
  const filter = {};
  if (query.entity) filter.entity = query.entity;
  if (query.action) filter.action = query.action;
  if (query.actorId) filter.actorId = query.actorId;
  const { items, total } = await auditRepository.list(filter, { skip, limit });
  return { items, total, page, limit };
}

module.exports = { log, listLogs };
