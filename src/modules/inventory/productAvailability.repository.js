const ProductAvailability = require("./productAvailability.model");

async function upsert({ productId, locationId, warehouseId, isAvailable }) {
  return ProductAvailability.findOneAndUpdate(
    { productId, locationId, warehouseId },
    { $set: { isAvailable } },
    { upsert: true, new: true, setDefaultsOnInsert: true }
  );
}

async function findAvailableProductIdsByLocation(locationId) {
  const rows = await ProductAvailability.find({
    locationId,
    isAvailable: true,
  }).select("productId");
  return [...new Set(rows.map((r) => r.productId.toString()))].map(
    (id) => rows.find((r) => r.productId.toString() === id).productId
  );
}

async function isProductAvailableAtLocation(productId, locationId) {
  const row = await ProductAvailability.findOne({
    productId,
    locationId,
    isAvailable: true,
  });
  return Boolean(row);
}

async function removeByWarehouseProduct(productId, warehouseId) {
  return ProductAvailability.deleteMany({ productId, warehouseId });
}

module.exports = {
  upsert,
  findAvailableProductIdsByLocation,
  isProductAvailableAtLocation,
  removeByWarehouseProduct,
};
