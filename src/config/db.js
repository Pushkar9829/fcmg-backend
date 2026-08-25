const dns = require("dns");
const mongoose = require("mongoose");
const { mongoUri } = require("./env");

async function connectDb() {
  // Some Windows/router DNS setups fail SRV lookup for mongodb+srv
  if (String(mongoUri).startsWith("mongodb+srv://")) {
    try {
      dns.setServers(["8.8.8.8", "1.1.1.1"]);
    } catch {
      // ignore
    }
  }
  await mongoose.connect(mongoUri);
  console.log("MongoDB connected");
}

module.exports = { connectDb };
