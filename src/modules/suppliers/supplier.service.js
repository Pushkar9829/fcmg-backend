const supplierRepository = require("./supplier.repository");
const companyRepository = require("../companies/company.repository");
const auditService = require("../audit/audit.service");
const AppError = require("../../shared/AppError");
const { getPagination } = require("../../shared/pagination");

async function create(data, actor, meta = {}) {
  if (data.companyId) {
    const company = await companyRepository.findById(data.companyId);
    if (!company) throw new AppError("Company not found", 400);
  }
  const supplier = await supplierRepository.create(data);
  await auditService.log({
    actorId: actor._id,
    action: "SUPPLIER_CREATE",
    entity: "Supplier",
    entityId: supplier._id,
    after: supplier.toObject(),
    ip: meta.ip,
  });
  return supplierRepository.findById(supplier._id);
}

async function list(query = {}) {
  const { page, limit, skip } = getPagination(query);
  const filter = {};
  if (query.companyId) filter.companyId = query.companyId;
  if (query.search) {
    filter.name = { $regex: query.search, $options: "i" };
  }
  const { items, total } = await supplierRepository.list(filter, { skip, limit });
  return { items, total, page, limit };
}

async function getById(id) {
  const supplier = await supplierRepository.findById(id);
  if (!supplier) throw new AppError("Supplier not found", 404);
  return supplier;
}

async function update(id, data, actor, meta = {}) {
  const before = await getById(id);
  if (data.companyId) {
    const company = await companyRepository.findById(data.companyId);
    if (!company) throw new AppError("Company not found", 400);
  }
  const supplier = await supplierRepository.updateById(id, data);
  await auditService.log({
    actorId: actor._id,
    action: "SUPPLIER_UPDATE",
    entity: "Supplier",
    entityId: id,
    before: before.toObject(),
    after: supplier.toObject(),
    ip: meta.ip,
  });
  return supplier;
}

async function remove(id, actor, meta = {}) {
  const before = await getById(id);
  await supplierRepository.deleteById(id);
  await auditService.log({
    actorId: actor._id,
    action: "SUPPLIER_DELETE",
    entity: "Supplier",
    entityId: id,
    before: before.toObject(),
    ip: meta.ip,
  });
  return { id };
}

module.exports = { create, list, getById, update, remove };
