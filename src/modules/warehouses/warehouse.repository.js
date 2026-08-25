const Warehouse = require("./warehouse.model");

async function create(data) {
  return Warehouse.create(data);
}

async function findById(id) {
  return Warehouse.findById(id)
    .populate("locationId")
    .populate("companyId", "name code");
}

async function findByLocation(locationId) {
  return Warehouse.find({ locationId, isActive: true });
}

async function list(filter = {}, { skip = 0, limit = 50 } = {}) {
  const [items, total] = await Promise.all([
    Warehouse.find(filter)
      .populate("locationId")
      .populate("companyId", "name code")
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit),
    Warehouse.countDocuments(filter),
  ]);
  return { items, total };
}

async function updateById(id, data) {
  return Warehouse.findByIdAndUpdate(id, data, {
    new: true,
    runValidators: true,
  })
    .populate("locationId")
    .populate("companyId", "name code");
}

async function deleteById(id) {
  return Warehouse.findByIdAndDelete(id);
}

module.exports = {
  create,
  findById,
  findByLocation,
  list,
  updateById,
  deleteById,
};
