const Cart = require("./cart.model");

async function findByUserId(userId) {
  return Cart.findOne({ userId }).populate(
    "items.productId",
    "name sku brand category images basePrice mrp unit isActive"
  );
}

async function findOrCreate(userId) {
  let cart = await Cart.findOne({ userId });
  if (!cart) {
    cart = await Cart.create({ userId, items: [] });
  }
  return cart;
}

async function save(cart) {
  await cart.save();
  return findByUserId(cart.userId);
}

async function clear(userId) {
  return Cart.findOneAndUpdate(
    { userId },
    { $set: { items: [] } },
    { new: true }
  );
}

module.exports = { findByUserId, findOrCreate, save, clear };
