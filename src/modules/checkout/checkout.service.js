const cartRepository = require("../cart/cart.repository");
const productRepository = require("../products/product.repository");
const couponRepository = require("../coupons/coupon.repository");
const couponService = require("../coupons/coupon.service");
const locationRepository = require("../locations/location.repository");
const warehouseRepository = require("../warehouses/warehouse.repository");
const inventoryRepository = require("../inventory/inventory.repository");
const productAvailabilityRepository = require("../inventory/productAvailability.repository");
const orderRepository = require("../orders/order.repository");
const auditService = require("../audit/audit.service");
const AppError = require("../../shared/AppError");
const { ORDER_STATUS } = require("../../config/constants");

async function checkout(userId, payload, actor, meta = {}) {
  const cart = await cartRepository.findByUserId(userId);
  if (!cart || !cart.items.length) {
    throw new AppError("Cart is empty", 400);
  }

  let location = null;
  if (payload.locationId) {
    location = await locationRepository.findById(payload.locationId);
  } else if (payload.pincode) {
    location = await locationRepository.findByPincode(payload.pincode);
  }
  if (!location || !location.serviceable) {
    throw new AppError("Delivery location not serviceable", 400);
  }

  const warehouses = await warehouseRepository.findByLocation(location._id);
  if (!warehouses.length) {
    throw new AppError("No warehouse serves this location", 400);
  }
  const warehouseIds = warehouses.map((w) => w._id);

  const orderItems = [];
  const allocations = [];
  let subtotal = 0;

  for (const item of cart.items) {
    const productId = item.productId._id || item.productId;
    const product = await productRepository.findById(productId);
    if (!product || !product.isActive) {
      throw new AppError(`Product unavailable: ${productId}`, 400);
    }

    let remaining = item.qty;
    const stockRows = await inventoryRepository.findStockRowsForProduct(
      product._id
    );
    const localRows = stockRows.filter((r) =>
      warehouseIds.some((id) => id.toString() === r.warehouseId.toString())
    );

    for (const row of localRows) {
      if (remaining <= 0) break;
      const available = row.quantity - row.reserved;
      if (available <= 0) continue;
      const take = Math.min(available, remaining);
      const updated = await inventoryRepository.decrementStock(
        product._id,
        row.warehouseId,
        take
      );
      if (!updated) {
        throw new AppError(`Insufficient stock for ${product.name}`, 400);
      }
      await productAvailabilityRepository.upsert({
        productId: product._id,
        locationId: location._id,
        warehouseId: row.warehouseId,
        isAvailable: updated.quantity - updated.reserved > 0,
      });
      allocations.push({
        productId: product._id,
        warehouseId: row.warehouseId,
        qty: take,
      });
      remaining -= take;
    }

    if (remaining > 0) {
      throw new AppError(
        `Insufficient stock for ${product.name} in your location`,
        400
      );
    }

    const lineTotal = product.basePrice * item.qty;
    subtotal += lineTotal;
    orderItems.push({
      productId: product._id,
      name: product.name,
      sku: product.sku,
      brand: product.brand,
      unitPrice: product.basePrice,
      qty: item.qty,
      lineTotal,
    });
  }

  let discount = 0;
  let couponCode = null;
  if (payload.couponCode) {
    const validated = await couponService.validateCoupon(
      payload.couponCode,
      subtotal
    );
    discount = validated.discount;
    couponCode = validated.coupon.code;
    await couponRepository.incrementUsed(validated.coupon.id);
  }

  const total = Math.max(0, subtotal - discount);
  const order = await orderRepository.create({
    userId,
    items: orderItems,
    subtotal,
    discount,
    total,
    couponCode,
    status: ORDER_STATUS.CONFIRMED,
    deliveryLocation: {
      locationId: location._id,
      pincode: location.pincode || payload.pincode,
      address: payload.address || "",
      city: location.city || payload.city || "",
      state: location.state || payload.state || "",
    },
    warehouseAllocations: allocations,
  });

  await cartRepository.clear(userId);

  await auditService.log({
    actorId: actor._id,
    action: "ORDER_CHECKOUT",
    entity: "Order",
    entityId: order._id,
    after: { total, itemCount: orderItems.length },
    ip: meta.ip,
  });

  return order;
}

module.exports = { checkout };
