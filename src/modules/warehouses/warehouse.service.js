const warehouseRepository = require("./warehouse.repository");
const locationRepository = require("../locations/location.repository");
const auditService = require("../audit/audit.service");
const AppError = require("../../shared/AppError");
const { getPagination } = require("../../shared/pagination");

async function create(data, actor, meta = {}) {
  const location = await locationRepository.findById(data.locationId);
  if (!location) throw new AppError("Location not found", 400);
  const warehouse = await warehouseRepository.create(data);
  const full = await warehouseRepository.findById(warehouse._id);
  await auditService.log({
    actorId: actor._id,
    action: "WAREHOUSE_CREATE",
    entity: "Warehouse",
    entityId: warehouse._id,
    after: full.toObject(),
    ip: meta.ip,
  });
  return full;
}

async function list(query = {}) {
  const { page, limit, skip } = getPagination(query);
  const filter = {};
  if (query.locationId) filter.locationId = query.locationId;
  if (query.companyId) filter.companyId = query.companyId;
  const { items, total } = await warehouseRepository.list(filter, {
    skip,
    limit,
  });
  return { items, total, page, limit };
}

async function getById(id) {
  const warehouse = await warehouseRepository.findById(id);
  if (!warehouse) throw new AppError("Warehouse not found", 404);
  return warehouse;
}

async function update(id, data, actor, meta = {}) {
  const before = await getById(id);
  if (data.locationId) {
    const location = await locationRepository.findById(data.locationId);
    if (!location) throw new AppError("Location not found", 400);
  }
  const warehouse = await warehouseRepository.updateById(id, data);
  await auditService.log({
    actorId: actor._id,
    action: "WAREHOUSE_UPDATE",
    entity: "Warehouse",
    entityId: id,
    before: before.toObject(),
    after: warehouse.toObject(),
    ip: meta.ip,
  });
  return warehouse;
}

async function remove(id, actor, meta = {}) {
  const before = await getById(id);
  await warehouseRepository.deleteById(id);
  await auditService.log({
    actorId: actor._id,
    action: "WAREHOUSE_DELETE",
    entity: "Warehouse",
    entityId: id,
    before: before.toObject(),
    ip: meta.ip,
  });
  return { id };
}

module.exports = { create, list, getById, update, remove };
