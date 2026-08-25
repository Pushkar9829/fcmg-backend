const TallySyncJob = require("./tally.model");

async function create(data) {
  return TallySyncJob.create(data);
}

async function updateById(id, data) {
  return TallySyncJob.findByIdAndUpdate(id, data, { new: true });
}

async function list({ skip = 0, limit = 20 } = {}) {
  const [items, total] = await Promise.all([
    TallySyncJob.find()
      .populate("startedBy", "name email")
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit),
    TallySyncJob.countDocuments(),
  ]);
  return { items, total };
}

async function findById(id) {
  return TallySyncJob.findById(id).populate("startedBy", "name email");
}

async function claimNextPending() {
  return TallySyncJob.findOneAndUpdate(
    { status: "pending" },
    {
      $set: {
        status: "running",
        startedAt: new Date(),
      },
    },
    { sort: { createdAt: 1 }, new: true }
  );
}

module.exports = { create, updateById, list, findById, claimNextPending };
