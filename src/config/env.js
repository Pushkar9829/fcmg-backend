require("dotenv").config();

module.exports = {
  port: process.env.PORT || 5000,
  mongoUri: process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/fmcg",
  jwtSecret: process.env.JWT_SECRET || "fmcg-dev-secret-change-me",
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || "7d",
  tallyIngestApiKey:
    process.env.TALLY_INGEST_API_KEY || "dev-tally-ingest-key-change-me",
};
