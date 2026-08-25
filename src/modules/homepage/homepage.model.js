const mongoose = require("mongoose");

const homepageConfigSchema = new mongoose.Schema(
  {
    key: { type: String, unique: true, default: "default" },
    sections: {
      type: [
        {
          type: { type: String, required: true },
          title: String,
          sortOrder: { type: Number, default: 0 },
          config: mongoose.Schema.Types.Mixed,
        },
      ],
      default: [],
    },
    isPublished: { type: Boolean, default: true },
  },
  { timestamps: true }
);

module.exports = mongoose.model("HomepageConfig", homepageConfigSchema);
