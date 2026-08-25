const Inventory = require("./inventory.model");

async function findByProductAndWarehouse(productId, warehouseId) {
  return Inventory.findOne({ productId, warehouseId });
}

async function upsert(productId, warehouseId, data) {
  return Inventory.findOneAndUpdate(
    { productId, warehouseId },
    { $set: data },
    { upsert: true, new: true, setDefaultsOnInsert: true }
  );
}

async function list(filter = {}, { skip = 0, limit = 50 } = {}) {
  const [items, total] = await Promise.all([
    Inventory.find(filter)
      .populate("productId", "name sku brand")
      .populate("warehouseId", "name code")
      .sort({ updatedAt: -1 })
      .skip(skip)
      .limit(limit),
    Inventory.countDocuments(filter),
  ]);
  return { items, total };
}

async function findAvailableProductIds(warehouseIds) {
  const rows = await Inventory.aggregate([
    {
      $match: {
        warehouseId: { $in: warehouseIds },
        $expr: { $gt: [{ $subtract: ["$quantity", "$reserved"] }, 0] },
      },
    },
    { $group: { _id: "$productId" } },
  ]);
  return rows.map((r) => r._id);
}

async function hasStock(productId, warehouseIds) {
  const row = await Inventory.findOne({
    productId,
    warehouseId: { $in: warehouseIds },
    $expr: { $gt: [{ $subtract: ["$quantity", "$reserved"] }, 0] },
  });
  return Boolean(row);
}

async function getAvailableQty(productId, warehouseIds) {
  const rows = await Inventory.find({
    productId,
    warehouseId: { $in: warehouseIds },
  });
  return rows.reduce((sum, r) => sum + Math.max(0, r.quantity - r.reserved), 0);
}

async function decrementStock(productId, warehouseId, qty) {
  const row = await Inventory.findOne({ productId, warehouseId });
  if (!row) return null;
  const available = row.quantity - row.reserved;
  if (available < qty) return null;
  row.quantity -= qty;
  await row.save();
  return row;
}

async function findStockRowsForProduct(productId) {
  return Inventory.find({
    productId,
    $expr: { $gt: [{ $subtract: ["$quantity", "$reserved"] }, 0] },
  }).sort({ quantity: -1 });
}

module.exports = {
  findByProductAndWarehouse,
  upsert,
  list,
  findAvailableProductIds,
  hasStock,
  getAvailableQty,
  decrementStock,
  findStockRowsForProduct,
};
