const companyRepository = require("./company.repository");
const auditService = require("../audit/audit.service");
const AppError = require("../../shared/AppError");
const { getPagination } = require("../../shared/pagination");

async function create(data, actor, meta = {}) {
  const company = await companyRepository.create(data);
  await auditService.log({
    actorId: actor._id,
    action: "COMPANY_CREATE",
    entity: "Company",
    entityId: company._id,
    after: company.toObject(),
    ip: meta.ip,
  });
  return company;
}

async function list(query = {}) {
  const { page, limit, skip } = getPagination(query);
  const filter = {};
  if (query.status) filter.status = query.status;
  if (query.search) {
    filter.$or = [
      { name: { $regex: query.search, $options: "i" } },
      { code: { $regex: query.search, $options: "i" } },
    ];
  }
  const { items, total } = await companyRepository.list(filter, { skip, limit });
  return { items, total, page, limit };
}

async function getById(id) {
  const company = await companyRepository.findById(id);
  if (!company) throw new AppError("Company not found", 404);
  return company;
}

async function update(id, data, actor, meta = {}) {
  const before = await getById(id);
  const company = await companyRepository.updateById(id, data);
  await auditService.log({
    actorId: actor._id,
    action: "COMPANY_UPDATE",
    entity: "Company",
    entityId: id,
    before: before.toObject(),
    after: company.toObject(),
    ip: meta.ip,
  });
  return company;
}

async function remove(id, actor, meta = {}) {
  const before = await getById(id);
  await companyRepository.deleteById(id);
  await auditService.log({
    actorId: actor._id,
    action: "COMPANY_DELETE",
    entity: "Company",
    entityId: id,
    before: before.toObject(),
    ip: meta.ip,
  });
  return { id };
}

module.exports = { create, list, getById, update, remove };
