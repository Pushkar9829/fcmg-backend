const Wishlist = require("./wishlist.model");

async function findByUserId(userId) {
  return Wishlist.findOne({ userId }).populate(
    "productIds",
    "name sku brand category images basePrice mrp unit isActive"
  );
}

async function findOrCreate(userId) {
  let doc = await Wishlist.findOne({ userId });
  if (!doc) doc = await Wishlist.create({ userId, productIds: [] });
  return doc;
}

async function save(doc) {
  await doc.save();
  return findByUserId(doc.userId);
}

module.exports = { findByUserId, findOrCreate, save };
