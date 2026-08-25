const Offer = require("./offer.model");

async function create(data) {
  return Offer.create(data);
}

async function findById(id) {
  return Offer.findById(id).populate("productIds", "name sku brand basePrice mrp");
}

async function list(filter = {}, { skip = 0, limit = 50 } = {}) {
  const [items, total] = await Promise.all([
    Offer.find(filter)
      .populate("productIds", "name sku brand basePrice mrp images")
      .sort({ startsAt: -1 })
      .skip(skip)
      .limit(limit),
    Offer.countDocuments(filter),
  ]);
  return { items, total };
}

async function updateById(id, data) {
  return Offer.findByIdAndUpdate(id, data, {
    new: true,
    runValidators: true,
  }).populate("productIds", "name sku brand basePrice mrp");
}

async function deleteById(id) {
  return Offer.findByIdAndDelete(id);
}

async function findActive(now = new Date()) {
  return Offer.find({
    isActive: true,
    startsAt: { $lte: now },
    endsAt: { $gte: now },
  }).populate("productIds", "name sku brand basePrice mrp images category unit");
}

module.exports = {
  create,
  findById,
  list,
  updateById,
  deleteById,
  findActive,
};
