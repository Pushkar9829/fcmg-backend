const Order = require("./order.model");

async function create(data) {
  return Order.create(data);
}

async function findById(id) {
  return Order.findById(id).populate("userId", "name email");
}

async function listByUser(userId, { skip = 0, limit = 20 } = {}) {
  const filter = { userId };
  const [items, total] = await Promise.all([
    Order.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit),
    Order.countDocuments(filter),
  ]);
  return { items, total };
}

async function listAll(filter = {}, { skip = 0, limit = 20 } = {}) {
  const [items, total] = await Promise.all([
    Order.find(filter)
      .populate("userId", "name email")
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit),
    Order.countDocuments(filter),
  ]);
  return { items, total };
}

async function updateById(id, data) {
  return Order.findByIdAndUpdate(id, data, { new: true, runValidators: true });
}

module.exports = { create, findById, listByUser, listAll, updateById };
