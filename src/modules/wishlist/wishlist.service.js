const wishlistRepository = require("./wishlist.repository");
const productRepository = require("../products/product.repository");
const { toCustomerProduct } = require("../products/product.dto");
const AppError = require("../../shared/AppError");

function mapWishlist(doc) {
  const products = (doc?.productIds || [])
    .filter(Boolean)
    .map(toCustomerProduct);
  return {
    id: doc?._id,
    products,
    count: products.length,
  };
}

async function get(userId) {
  const doc = await wishlistRepository.findByUserId(userId);
  return mapWishlist(doc || { productIds: [] });
}

async function add(userId, productId) {
  const product = await productRepository.findById(productId);
  if (!product || !product.isActive) {
    throw new AppError("Product not found", 404);
  }
  const doc = await wishlistRepository.findOrCreate(userId);
  const exists = doc.productIds.some(
    (id) => id.toString() === productId.toString()
  );
  if (!exists) doc.productIds.push(productId);
  const saved = await wishlistRepository.save(doc);
  return mapWishlist(saved);
}

async function remove(userId, productId) {
  const doc = await wishlistRepository.findOrCreate(userId);
  doc.productIds = doc.productIds.filter(
    (id) => id.toString() !== productId.toString()
  );
  const saved = await wishlistRepository.save(doc);
  return mapWishlist(saved);
}

module.exports = { get, add, remove };
