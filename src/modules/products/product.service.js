const productRepository = require("./product.repository");
const companyRepository = require("../companies/company.repository");
const supplierRepository = require("../suppliers/supplier.repository");
const inventoryRepository = require("../inventory/inventory.repository");
const productAvailabilityRepository = require("../inventory/productAvailability.repository");
const warehouseRepository = require("../warehouses/warehouse.repository");
const locationRepository = require("../locations/location.repository");
const auditService = require("../audit/audit.service");
const AppError = require("../../shared/AppError");
const { getPagination } = require("../../shared/pagination");
const { toCustomerProduct, toAdminProduct } = require("./product.dto");

async function assertCompany(companyId) {
  const company = await companyRepository.findById(companyId);
  if (!company) throw new AppError("Company not found", 400);
  return company;
}

async function create(data, actor, meta = {}) {
  await assertCompany(data.companyId);
  if (data.supplierId) {
    const supplier = await supplierRepository.findById(data.supplierId);
    if (!supplier) throw new AppError("Supplier not found", 400);
  }
  const product = await productRepository.create(data);
  const full = await productRepository.findById(product._id, {
    populateAdmin: true,
  });
  await auditService.log({
    actorId: actor._id,
    action: "PRODUCT_CREATE",
    entity: "Product",
    entityId: product._id,
    after: toAdminProduct(full),
    ip: meta.ip,
  });
  return toAdminProduct(full);
}

async function adminList(query = {}) {
  const { page, limit, skip } = getPagination(query);
  const filter = {};
  if (query.companyId) filter.companyId = query.companyId;
  if (query.category) filter.category = query.category;
  if (query.isActive !== undefined) filter.isActive = query.isActive === "true";
  if (query.fromTally === "true" || query.fromTally === "1") {
    filter.tallyItemId = { $nin: [null, ""] };
  }
  if (query.search) {
    filter.$or = [
      { name: { $regex: query.search, $options: "i" } },
      { brand: { $regex: query.search, $options: "i" } },
      { sku: { $regex: query.search, $options: "i" } },
    ];
  }
  const { items, total } = await productRepository.list(filter, {
    skip,
    limit,
    populateAdmin: true,
  });
  return {
    items: items.map(toAdminProduct),
    total,
    page,
    limit,
  };
}

async function getAdminById(id) {
  const product = await productRepository.findById(id, { populateAdmin: true });
  if (!product) throw new AppError("Product not found", 404);
  return toAdminProduct(product);
}

async function update(id, data, actor, meta = {}) {
  const before = await productRepository.findById(id, { populateAdmin: true });
  if (!before) throw new AppError("Product not found", 404);
  if (data.companyId) await assertCompany(data.companyId);
  const product = await productRepository.updateById(id, data);
  await auditService.log({
    actorId: actor._id,
    action: "PRODUCT_UPDATE",
    entity: "Product",
    entityId: id,
    before: toAdminProduct(before),
    after: toAdminProduct(product),
    ip: meta.ip,
  });
  return toAdminProduct(product);
}

async function remove(id, actor, meta = {}) {
  const before = await productRepository.findById(id, { populateAdmin: true });
  if (!before) throw new AppError("Product not found", 404);
  await productRepository.deleteById(id);
  await auditService.log({
    actorId: actor._id,
    action: "PRODUCT_DELETE",
    entity: "Product",
    entityId: id,
    before: toAdminProduct(before),
    ip: meta.ip,
  });
  return { id };
}

async function resolveLocation(query) {
  if (query.locationId) {
    const location = await locationRepository.findById(query.locationId);
    if (!location || !location.serviceable) return null;
    return location;
  }
  if (query.pincode) {
    const location = await locationRepository.findByPincode(query.pincode);
    if (!location || !location.serviceable) return null;
    return location;
  }
  return undefined;
}

async function customerList(query = {}) {
  const { page, limit, skip } = getPagination(query);
  const filter = { isActive: true };
  if (query.category) filter.category = query.category;
  if (query.search) {
    filter.$or = [
      { name: { $regex: query.search, $options: "i" } },
      { brand: { $regex: query.search, $options: "i" } },
      { sku: { $regex: query.search, $options: "i" } },
    ];
  }

  const location = await resolveLocation(query);
  if (location === null) {
    return { items: [], total: 0, page, limit };
  }
  if (location) {
    let availableProductIds =
      await productAvailabilityRepository.findAvailableProductIdsByLocation(
        location._id
      );
    if (!availableProductIds.length) {
      const warehouses = await warehouseRepository.findByLocation(location._id);
      availableProductIds = await inventoryRepository.findAvailableProductIds(
        warehouses.map((w) => w._id)
      );
    }
    filter._id = { $in: availableProductIds };
  }

  const { items, total } = await productRepository.list(filter, {
    skip,
    limit,
    populateAdmin: false,
  });
  return {
    items: items.map(toCustomerProduct),
    total,
    page,
    limit,
  };
}

async function customerGetById(id, query = {}) {
  const product = await productRepository.findById(id);
  if (!product || !product.isActive) {
    throw new AppError("Product not found", 404);
  }

  const location = await resolveLocation(query);
  if (location === null) {
    throw new AppError("Product not available in this location", 404);
  }
  if (location) {
    let available =
      await productAvailabilityRepository.isProductAvailableAtLocation(
        product._id,
        location._id
      );
    if (!available) {
      const warehouses = await warehouseRepository.findByLocation(location._id);
      available = await inventoryRepository.hasStock(
        product._id,
        warehouses.map((w) => w._id)
      );
    }
    if (!available) {
      throw new AppError("Product not available in this location", 404);
    }
  }

  return toCustomerProduct(product);
}

module.exports = {
  create,
  adminList,
  getAdminById,
  update,
  remove,
  customerList,
  customerGetById,
};
