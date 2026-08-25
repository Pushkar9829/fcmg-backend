const Location = require("./location.model");

async function create(data) {
  return Location.create(data);
}

async function findById(id) {
  return Location.findById(id);
}

async function findByPincode(pincode) {
  return Location.findOne({ pincode: String(pincode), serviceable: true });
}

async function list(filter = {}, { skip = 0, limit = 50 } = {}) {
  const [items, total] = await Promise.all([
    Location.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit),
    Location.countDocuments(filter),
  ]);
  return { items, total };
}

async function updateById(id, data) {
  return Location.findByIdAndUpdate(id, data, {
    new: true,
    runValidators: true,
  });
}

async function deleteById(id) {
  return Location.findByIdAndDelete(id);
}

module.exports = {
  create,
  findById,
  findByPincode,
  list,
  updateById,
  deleteById,
};
