const inventoryRepository = require("./inventory.repository");
const productAvailabilityRepository = require("./productAvailability.repository");
const productRepository = require("../products/product.repository");
const warehouseRepository = require("../warehouses/warehouse.repository");
const auditService = require("../audit/audit.service");
const AppError = require("../../shared/AppError");
const { getPagination } = require("../../shared/pagination");

async function list(query = {}) {
  const { page, limit, skip } = getPagination(query);
  const filter = {};
  if (query.productId) filter.productId = query.productId;
  if (query.warehouseId) filter.warehouseId = query.warehouseId;
  const { items, total } = await inventoryRepository.list(filter, {
    skip,
    limit,
  });
  return { items, total, page, limit };
}

async function syncAvailability(productId, warehouse, quantity, reserved = 0) {
  const locationId = warehouse.locationId?._id || warehouse.locationId;
  if (!locationId) return;
  const available = quantity - reserved > 0;
  await productAvailabilityRepository.upsert({
    productId,
    locationId,
    warehouseId: warehouse._id,
    isAvailable: available,
  });
}

async function adjust(
  { productId, warehouseId, quantity, mode = "set" },
  actor,
  meta = {}
) {
  const product = await productRepository.findById(productId);
  if (!product) throw new AppError("Product not found", 400);
  const warehouse = await warehouseRepository.findById(warehouseId);
  if (!warehouse) throw new AppError("Warehouse not found", 400);

  const before = await inventoryRepository.findByProductAndWarehouse(
    productId,
    warehouseId
  );
  let nextQty = Number(quantity);
  if (mode === "delta") {
    nextQty = (before?.quantity || 0) + Number(quantity);
  }
  if (nextQty < 0) throw new AppError("Quantity cannot be negative", 400);

  const after = await inventoryRepository.upsert(productId, warehouseId, {
    quantity: nextQty,
    reserved: before?.reserved || 0,
  });

  await syncAvailability(
    productId,
    warehouse,
    after.quantity,
    after.reserved || 0
  );

  await auditService.log({
    actorId: actor._id,
    action: "INVENTORY_ADJUST",
    entity: "Inventory",
    entityId: after._id,
    before: before ? before.toObject() : null,
    after: after.toObject(),
    ip: meta.ip,
    meta: { mode, productId, warehouseId },
  });

  return after;
}

module.exports = { list, adjust, syncAvailability };
