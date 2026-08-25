const { connectDb } = require("./src/config/db");
const { port } = require("./src/config/env");
const app = require("./src/app");

async function start() {
  await connectDb();
  app.listen(port, () => {
    console.log(`Server running on http://localhost:${port}`);
  });
}

start().catch((err) => {
  console.error("Failed to start server:", err.message);
  process.exit(1);
});
