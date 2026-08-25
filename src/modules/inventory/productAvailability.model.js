const mongoose = require("mongoose");

const productAvailabilitySchema = new mongoose.Schema(
  {
    productId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Product",
      required: true,
    },
    locationId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Location",
      required: true,
    },
    warehouseId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Warehouse",
      required: true,
    },
    isAvailable: { type: Boolean, default: true },
  },
  { timestamps: true }
);

productAvailabilitySchema.index(
  { productId: 1, locationId: 1, warehouseId: 1 },
  { unique: true }
);
productAvailabilitySchema.index({ locationId: 1, isAvailable: 1 });

module.exports = mongoose.model("ProductAvailability", productAvailabilitySchema);
