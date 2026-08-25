const couponRepository = require("./coupon.repository");
const auditService = require("../audit/audit.service");
const AppError = require("../../shared/AppError");
const { getPagination } = require("../../shared/pagination");
const { COUPON_TYPES } = require("../../config/constants");

function calcDiscount(coupon, subtotal) {
  if (coupon.type === COUPON_TYPES.PERCENT) {
    return Math.min(subtotal, (subtotal * coupon.value) / 100);
  }
  return Math.min(subtotal, coupon.value);
}

async function create(data, actor, meta = {}) {
  const coupon = await couponRepository.create({
    ...data,
    code: data.code.toUpperCase(),
  });
  await auditService.log({
    actorId: actor._id,
    action: "COUPON_CREATE",
    entity: "Coupon",
    entityId: coupon._id,
    after: coupon.toObject(),
    ip: meta.ip,
  });
  return coupon;
}

async function list(query = {}) {
  const { page, limit, skip } = getPagination(query);
  const { items, total } = await couponRepository.list({}, { skip, limit });
  return { items, total, page, limit };
}

async function getById(id) {
  const coupon = await couponRepository.findById(id);
  if (!coupon) throw new AppError("Coupon not found", 404);
  return coupon;
}

async function update(id, data, actor, meta = {}) {
  const before = await getById(id);
  if (data.code) data.code = data.code.toUpperCase();
  const coupon = await couponRepository.updateById(id, data);
  await auditService.log({
    actorId: actor._id,
    action: "COUPON_UPDATE",
    entity: "Coupon",
    entityId: id,
    before: before.toObject(),
    after: coupon.toObject(),
    ip: meta.ip,
  });
  return coupon;
}

async function remove(id, actor, meta = {}) {
  const before = await getById(id);
  await couponRepository.deleteById(id);
  await auditService.log({
    actorId: actor._id,
    action: "COUPON_DELETE",
    entity: "Coupon",
    entityId: id,
    before: before.toObject(),
    ip: meta.ip,
  });
  return { id };
}

async function validateCoupon(code, subtotal) {
  const coupon = await couponRepository.findByCode(code);
  if (!coupon || !coupon.isActive) {
    throw new AppError("Invalid coupon", 400);
  }
  const now = new Date();
  if (now < coupon.validFrom || now > coupon.validTo) {
    throw new AppError("Coupon expired or not yet valid", 400);
  }
  if (coupon.usageLimit != null && coupon.usedCount >= coupon.usageLimit) {
    throw new AppError("Coupon usage limit reached", 400);
  }
  if (subtotal < coupon.minOrder) {
    throw new AppError(`Minimum order ₹${coupon.minOrder} required`, 400);
  }
  const discount = calcDiscount(coupon, subtotal);
  return {
    coupon: {
      id: coupon._id,
      code: coupon.code,
      type: coupon.type,
      value: coupon.value,
    },
    discount,
    payable: Math.max(0, subtotal - discount),
  };
}

module.exports = {
  create,
  list,
  getById,
  update,
  remove,
  validateCoupon,
  calcDiscount,
};
