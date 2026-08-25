const User = require("./user.model");

async function create(data) {
  return User.create(data);
}

async function findById(id) {
  return User.findById(id);
}

async function findByIdWithPassword(id) {
  return User.findById(id).select("+passwordHash");
}

async function findByEmail(email) {
  return User.findOne({ email: email.toLowerCase() });
}

async function findByEmailWithPassword(email) {
  return User.findOne({ email: email.toLowerCase() }).select("+passwordHash");
}

async function list(filter = {}, { skip = 0, limit = 20 } = {}) {
  const [items, total] = await Promise.all([
    User.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit),
    User.countDocuments(filter),
  ]);
  return { items, total };
}

async function updateById(id, data) {
  return User.findByIdAndUpdate(id, data, { new: true, runValidators: true });
}

module.exports = {
  create,
  findById,
  findByIdWithPassword,
  findByEmail,
  findByEmailWithPassword,
  list,
  updateById,
};
