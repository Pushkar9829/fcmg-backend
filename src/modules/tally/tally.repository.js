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

module.exports = { create, updateById, list, findById };
