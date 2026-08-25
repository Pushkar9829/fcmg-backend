const cartRepository = require("./cart.repository");
const productRepository = require("../products/product.repository");
const { toCustomerProduct } = require("../products/product.dto");
const AppError = require("../../shared/AppError");

function mapCart(cart) {
  if (!cart) return { items: [], itemCount: 0, subtotal: 0 };
  const items = (cart.items || [])
    .filter((i) => i.productId)
    .map((i) => {
      const product = toCustomerProduct(i.productId);
      return {
        product,
        qty: i.qty,
        lineTotal: product.basePrice * i.qty,
      };
    });
  const subtotal = items.reduce((s, i) => s + i.lineTotal, 0);
  return {
    id: cart._id,
    items,
    itemCount: items.reduce((s, i) => s + i.qty, 0),
    subtotal,
  };
}

async function getCart(userId) {
  const cart = await cartRepository.findByUserId(userId);
  return mapCart(cart || { items: [] });
}

async function addItem(userId, { productId, qty = 1 }) {
  const product = await productRepository.findById(productId);
  if (!product || !product.isActive) {
    throw new AppError("Product not found", 404);
  }
  const cart = await cartRepository.findOrCreate(userId);
  const existing = cart.items.find(
    (i) => i.productId.toString() === productId.toString()
  );
  if (existing) {
    existing.qty += Number(qty);
  } else {
    cart.items.push({ productId, qty: Number(qty) });
  }
  const saved = await cartRepository.save(cart);
  return mapCart(saved);
}

async function updateItem(userId, productId, qty) {
  const cart = await cartRepository.findOrCreate(userId);
  const item = cart.items.find(
    (i) => i.productId.toString() === productId.toString()
  );
  if (!item) throw new AppError("Item not in cart", 404);
  if (Number(qty) <= 0) {
    cart.items = cart.items.filter(
      (i) => i.productId.toString() !== productId.toString()
    );
  } else {
    item.qty = Number(qty);
  }
  const saved = await cartRepository.save(cart);
  return mapCart(saved);
}

async function removeItem(userId, productId) {
  const cart = await cartRepository.findOrCreate(userId);
  cart.items = cart.items.filter(
    (i) => i.productId.toString() !== productId.toString()
  );
  const saved = await cartRepository.save(cart);
  return mapCart(saved);
}

async function clearCart(userId) {
  await cartRepository.clear(userId);
  return mapCart({ items: [] });
}

module.exports = { getCart, addItem, updateItem, removeItem, clearCart, mapCart };
