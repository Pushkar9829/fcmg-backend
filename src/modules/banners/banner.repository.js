const Banner = require("./banner.model");

async function create(data) {
  return Banner.create(data);
}

async function findById(id) {
  return Banner.findById(id);
}

async function list(filter = {}, { skip = 0, limit = 50 } = {}) {
  const [items, total] = await Promise.all([
    Banner.find(filter).sort({ sortOrder: 1, createdAt: -1 }).skip(skip).limit(limit),
    Banner.countDocuments(filter),
  ]);
  return { items, total };
}

async function updateById(id, data) {
  return Banner.findByIdAndUpdate(id, data, { new: true, runValidators: true });
}

async function deleteById(id) {
  return Banner.findByIdAndDelete(id);
}

async function findActive(placement, now = new Date()) {
  const filter = {
    isActive: true,
    $and: [
      { $or: [{ startsAt: null }, { startsAt: { $lte: now } }] },
      { $or: [{ endsAt: null }, { endsAt: { $gte: now } }] },
    ],
  };
  if (placement) filter.placement = placement;
  return Banner.find(filter).sort({ sortOrder: 1, createdAt: -1 });
}

module.exports = {
  create,
  findById,
  list,
  updateById,
  deleteById,
  findActive,
};
