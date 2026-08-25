const AuditLog = require("./audit.model");

async function create(data) {
  return AuditLog.create(data);
}

async function list(filter = {}, { skip = 0, limit = 50 } = {}) {
  const [items, total] = await Promise.all([
    AuditLog.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit).populate("actorId", "name email role"),
    AuditLog.countDocuments(filter),
  ]);
  return { items, total };
}

module.exports = { create, list };
