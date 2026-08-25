require("dotenv").config();
const bcrypt = require("bcryptjs");
const mongoose = require("mongoose");
const { connectDb } = require("../src/config/db");
const { ROLES } = require("../src/config/constants");
const User = require("../src/modules/users/user.model");

async function upsertUser({ name, email, password, role }) {
  const passwordHash = await bcrypt.hash(password, 10);
  return User.findOneAndUpdate(
    { email },
    { $set: { name, email, passwordHash, role, isActive: true } },
    { upsert: true, new: true, setDefaultsOnInsert: true }
  );
}

async function seedAdminsOnly() {
  await connectDb();
  console.log("DB:", process.env.MONGODB_URI?.replace(/:[^:@]+@/, ":****@"));

  console.log("Seeding Admin (super_admin) + Subadmin (admin) only...");
  await upsertUser({
    name: "Super Admin",
    email: "superadmin@fmcg.local",
    password: "SuperAdmin@123",
    role: ROLES.SUPER_ADMIN,
  });
  await upsertUser({
    name: "Admin User",
    email: "admin@fmcg.local",
    password: "Admin@123",
    role: ROLES.ADMIN,
  });

  console.log("Done.");
  console.log("  Admin     -> superadmin@fmcg.local / SuperAdmin@123");
  console.log("  Subadmin  -> admin@fmcg.local / Admin@123");
  await mongoose.disconnect();
}

seedAdminsOnly().catch(async (err) => {
  console.error(err);
  await mongoose.disconnect();
  process.exit(1);
});
