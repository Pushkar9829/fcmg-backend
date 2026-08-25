const Coupon = require("./coupon.model");

async function create(data) {
  return Coupon.create(data);
}

async function findById(id) {
  return Coupon.findById(id);
}

async function findByCode(code) {
  return Coupon.findOne({ code: code.toUpperCase() });
}

async function list(filter = {}, { skip = 0, limit = 50 } = {}) {
  const [items, total] = await Promise.all([
    Coupon.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit),
    Coupon.countDocuments(filter),
  ]);
  return { items, total };
}

async function updateById(id, data) {
  return Coupon.findByIdAndUpdate(id, data, { new: true, runValidators: true });
}

async function deleteById(id) {
  return Coupon.findByIdAndDelete(id);
}

async function incrementUsed(id) {
  return Coupon.findByIdAndUpdate(id, { $inc: { usedCount: 1 } }, { new: true });
}

module.exports = {
  create,
  findById,
  findByCode,
  list,
  updateById,
  deleteById,
  incrementUsed,
};
