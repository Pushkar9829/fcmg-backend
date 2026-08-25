const bannerRepository = require("./banner.repository");
const auditService = require("../audit/audit.service");
const AppError = require("../../shared/AppError");
const { getPagination } = require("../../shared/pagination");

async function create(data, actor, meta = {}) {
  const banner = await bannerRepository.create(data);
  await auditService.log({
    actorId: actor._id,
    action: "BANNER_CREATE",
    entity: "Banner",
    entityId: banner._id,
    after: banner.toObject(),
    ip: meta.ip,
  });
  return banner;
}

async function list(query = {}) {
  const { page, limit, skip } = getPagination(query);
  const filter = {};
  if (query.placement) filter.placement = query.placement;
  const { items, total } = await bannerRepository.list(filter, { skip, limit });
  return { items, total, page, limit };
}

async function getById(id) {
  const banner = await bannerRepository.findById(id);
  if (!banner) throw new AppError("Banner not found", 404);
  return banner;
}

async function update(id, data, actor, meta = {}) {
  const before = await getById(id);
  const banner = await bannerRepository.updateById(id, data);
  await auditService.log({
    actorId: actor._id,
    action: "BANNER_UPDATE",
    entity: "Banner",
    entityId: id,
    before: before.toObject(),
    after: banner.toObject(),
    ip: meta.ip,
  });
  return banner;
}

async function remove(id, actor, meta = {}) {
  const before = await getById(id);
  await bannerRepository.deleteById(id);
  await auditService.log({
    actorId: actor._id,
    action: "BANNER_DELETE",
    entity: "Banner",
    entityId: id,
    before: before.toObject(),
    ip: meta.ip,
  });
  return { id };
}

async function listPublic(query = {}) {
  return bannerRepository.findActive(query.placement);
}

module.exports = { create, list, getById, update, remove, listPublic };
