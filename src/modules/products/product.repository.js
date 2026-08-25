const Product = require("./product.model");

const adminPopulate = [
  { path: "companyId", select: "name code status" },
  { path: "supplierId", select: "name" },
];

async function create(data) {
  return Product.create(data);
}

async function findById(id, { populateAdmin = false } = {}) {
  const q = Product.findById(id);
  if (populateAdmin) q.populate(adminPopulate);
  return q;
}

async function findBySku(sku) {
  return Product.findOne({ sku: sku.toUpperCase() });
}

async function list(filter = {}, { skip = 0, limit = 20, populateAdmin = false } = {}) {
  const q = Product.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit);
  if (populateAdmin) q.populate(adminPopulate);
  const [items, total] = await Promise.all([q, Product.countDocuments(filter)]);
  return { items, total };
}

async function updateById(id, data) {
  return Product.findByIdAndUpdate(id, data, {
    new: true,
    runValidators: true,
  }).populate(adminPopulate);
}

async function deleteById(id) {
  return Product.findByIdAndDelete(id);
}

async function upsertBySku(sku, data) {
  return Product.findOneAndUpdate(
    { sku: sku.toUpperCase() },
    { $set: { ...data, sku: sku.toUpperCase() } },
    { upsert: true, new: true, setDefaultsOnInsert: true }
  );
}

async function findByIds(ids) {
  return Product.find({ _id: { $in: ids } });
}

module.exports = {
  create,
  findById,
  findBySku,
  list,
  updateById,
  deleteById,
  upsertBySku,
  findByIds,
};
