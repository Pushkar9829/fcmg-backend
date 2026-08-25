const mongoose = require("mongoose");

const tallySyncJobSchema = new mongoose.Schema(
  {
    status: {
      type: String,
      enum: ["pending", "running", "completed", "failed"],
      default: "pending",
    },
    startedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
    summary: {
      companiesUpserted: { type: Number, default: 0 },
      productsUpserted: { type: Number, default: 0 },
    },
    syncErrors: [{ type: String }],
    startedAt: { type: Date },
    finishedAt: { type: Date },
  },
  { timestamps: true }
);

module.exports = mongoose.model("TallySyncJob", tallySyncJobSchema);
