const Company = require("./company.model");

async function create(data) {
  return Company.create(data);
}

async function findById(id) {
  return Company.findById(id);
}

async function findByCode(code) {
  return Company.findOne({ code: code.toUpperCase() });
}

async function list(filter = {}, { skip = 0, limit = 50 } = {}) {
  const [items, total] = await Promise.all([
    Company.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit),
    Company.countDocuments(filter),
  ]);
  return { items, total };
}

async function updateById(id, data) {
  return Company.findByIdAndUpdate(id, data, { new: true, runValidators: true });
}

async function deleteById(id) {
  return Company.findByIdAndDelete(id);
}

async function upsertByCode(code, data) {
  return Company.findOneAndUpdate(
    { code: code.toUpperCase() },
    { $set: { ...data, code: code.toUpperCase() } },
    { upsert: true, new: true, setDefaultsOnInsert: true }
  );
}

module.exports = {
  create,
  findById,
  findByCode,
  list,
  updateById,
  deleteById,
  upsertByCode,
};
