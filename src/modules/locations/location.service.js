const locationRepository = require("./location.repository");
const auditService = require("../audit/audit.service");
const AppError = require("../../shared/AppError");
const { getPagination } = require("../../shared/pagination");

async function create(data, actor, meta = {}) {
  const location = await locationRepository.create(data);
  await auditService.log({
    actorId: actor._id,
    action: "LOCATION_CREATE",
    entity: "Location",
    entityId: location._id,
    after: location.toObject(),
    ip: meta.ip,
  });
  return location;
}

async function list(query = {}) {
  const { page, limit, skip } = getPagination(query);
  const filter = {};
  if (query.serviceable !== undefined) {
    filter.serviceable = query.serviceable === "true";
  }
  if (query.pincode) filter.pincode = query.pincode;
  if (query.search) {
    filter.$or = [
      { name: { $regex: query.search, $options: "i" } },
      { city: { $regex: query.search, $options: "i" } },
      { pincode: { $regex: query.search, $options: "i" } },
    ];
  }
  const { items, total } = await locationRepository.list(filter, { skip, limit });
  return { items, total, page, limit };
}

async function getById(id) {
  const location = await locationRepository.findById(id);
  if (!location) throw new AppError("Location not found", 404);
  return location;
}

async function update(id, data, actor, meta = {}) {
  const before = await getById(id);
  const location = await locationRepository.updateById(id, data);
  await auditService.log({
    actorId: actor._id,
    action: "LOCATION_UPDATE",
    entity: "Location",
    entityId: id,
    before: before.toObject(),
    after: location.toObject(),
    ip: meta.ip,
  });
  return location;
}

async function remove(id, actor, meta = {}) {
  const before = await getById(id);
  await locationRepository.deleteById(id);
  await auditService.log({
    actorId: actor._id,
    action: "LOCATION_DELETE",
    entity: "Location",
    entityId: id,
    before: before.toObject(),
    ip: meta.ip,
  });
  return { id };
}

module.exports = { create, list, getById, update, remove };
