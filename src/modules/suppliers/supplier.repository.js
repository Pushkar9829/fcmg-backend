const Supplier = require("./supplier.model");

async function create(data) {
  return Supplier.create(data);
}

async function findById(id) {
  return Supplier.findById(id).populate("companyId", "name code");
}

async function list(filter = {}, { skip = 0, limit = 50 } = {}) {
  const [items, total] = await Promise.all([
    Supplier.find(filter)
      .populate("companyId", "name code")
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit),
    Supplier.countDocuments(filter),
  ]);
  return { items, total };
}

async function updateById(id, data) {
  return Supplier.findByIdAndUpdate(id, data, {
    new: true,
    runValidators: true,
  }).populate("companyId", "name code");
}

async function deleteById(id) {
  return Supplier.findByIdAndDelete(id);
}

module.exports = { create, findById, list, updateById, deleteById };
