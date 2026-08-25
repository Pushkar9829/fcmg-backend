const mongoose = require("mongoose");

const locationSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    type: {
      type: String,
      enum: ["city", "pincode", "zone"],
      default: "pincode",
    },
    pincode: { type: String, trim: true },
    city: { type: String, trim: true, default: "" },
    state: { type: String, trim: true, default: "" },
    serviceable: { type: Boolean, default: true },
  },
  { timestamps: true }
);

locationSchema.index({ pincode: 1 });

module.exports = mongoose.model("Location", locationSchema);
