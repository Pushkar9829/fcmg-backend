const mongoose = require("mongoose");
const { PRODUCT_CATEGORIES } = require("../../config/constants");

const productSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    sku: {
      type: String,
      required: true,
      unique: true,
      uppercase: true,
      trim: true,
    },
    brand: { type: String, required: true, trim: true },
    category: {
      type: String,
      enum: PRODUCT_CATEGORIES,
      default: "Other",
    },
    images: [{ type: String }],
    companyId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Company",
      required: true,
    },
    supplierId: { type: mongoose.Schema.Types.ObjectId, ref: "Supplier" },
    basePrice: { type: Number, required: true, min: 0 },
    mrp: { type: Number, required: true, min: 0 },
    unit: { type: String, default: "pcs" },
    description: { type: String, default: "" },
    isActive: { type: Boolean, default: true },
    tallyItemId: { type: String, default: null },
  },
  { timestamps: true }
);

productSchema.index({ companyId: 1 });
productSchema.index({ category: 1, isActive: 1 });

module.exports = mongoose.model("Product", productSchema);
