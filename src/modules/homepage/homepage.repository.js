const HomepageConfig = require("./homepage.model");

async function getByKey(key = "default") {
  return HomepageConfig.findOne({ key });
}

async function upsert(key, data) {
  return HomepageConfig.findOneAndUpdate(
    { key },
    { $set: data },
    { upsert: true, new: true, setDefaultsOnInsert: true }
  );
}

module.exports = { getByKey, upsert };
