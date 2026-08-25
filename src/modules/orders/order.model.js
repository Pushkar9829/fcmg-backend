const mongoose = require("mongoose");
const { ORDER_STATUS } = require("../../config/constants");

const orderItemSchema = new mongoose.Schema(
  {
    productId: { type: mongoose.Schema.Types.ObjectId, ref: "Product" },
    name: String,
    sku: String,
    brand: String,
    unitPrice: Number,
    qty: Number,
    lineTotal: Number,
  },
  { _id: false }
);

const orderSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    items: [orderItemSchema],
    subtotal: { type: Number, required: true },
    discount: { type: Number, default: 0 },
    total: { type: Number, required: true },
    couponCode: { type: String, default: null },
    status: {
      type: String,
      enum: Object.values(ORDER_STATUS),
      default: ORDER_STATUS.PENDING,
    },
    deliveryLocation: {
      locationId: { type: mongoose.Schema.Types.ObjectId, ref: "Location" },
      pincode: String,
      address: String,
      city: String,
      state: String,
    },
    warehouseAllocations: [
      {
        productId: mongoose.Schema.Types.ObjectId,
        warehouseId: mongoose.Schema.Types.ObjectId,
        qty: Number,
      },
    ],
  },
  { timestamps: true }
);

orderSchema.index({ userId: 1, createdAt: -1 });

module.exports = mongoose.model("Order", orderSchema);
