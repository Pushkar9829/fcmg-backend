const offerRepository = require("./offer.repository");
const auditService = require("../audit/audit.service");
const AppError = require("../../shared/AppError");
const { getPagination } = require("../../shared/pagination");
const { toCustomerProduct } = require("../products/product.dto");

function sanitizeOffer(offer, forCustomer = false) {
  const o = offer.toObject ? offer.toObject() : { ...offer };
  if (forCustomer && Array.isArray(o.productIds)) {
    o.productIds = o.productIds.map((p) =>
      p && p.name ? toCustomerProduct(p) : p
    );
  }
  return o;
}

async function create(data, actor, meta = {}) {
  const offer = await offerRepository.create(data);
  await auditService.log({
    actorId: actor._id,
    action: "OFFER_CREATE",
    entity: "Offer",
    entityId: offer._id,
    after: offer.toObject(),
    ip: meta.ip,
  });
  return offerRepository.findById(offer._id);
}

async function list(query = {}) {
  const { page, limit, skip } = getPagination(query);
  const filter = {};
  if (query.isSale !== undefined) filter.isSale = query.isSale === "true";
  const { items, total } = await offerRepository.list(filter, { skip, limit });
  return { items, total, page, limit };
}

async function getById(id) {
  const offer = await offerRepository.findById(id);
  if (!offer) throw new AppError("Offer not found", 404);
  return offer;
}

async function update(id, data, actor, meta = {}) {
  const before = await getById(id);
  const offer = await offerRepository.updateById(id, data);
  await auditService.log({
    actorId: actor._id,
    action: "OFFER_UPDATE",
    entity: "Offer",
    entityId: id,
    before: before.toObject(),
    after: offer.toObject(),
    ip: meta.ip,
  });
  return offer;
}

async function remove(id, actor, meta = {}) {
  const before = await getById(id);
  await offerRepository.deleteById(id);
  await auditService.log({
    actorId: actor._id,
    action: "OFFER_DELETE",
    entity: "Offer",
    entityId: id,
    before: before.toObject(),
    ip: meta.ip,
  });
  return { id };
}

async function listActive() {
  const items = await offerRepository.findActive();
  return items.map((o) => sanitizeOffer(o, true));
}

module.exports = {
  create,
  list,
  getById,
  update,
  remove,
  listActive,
};
