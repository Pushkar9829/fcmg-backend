require("dotenv").config();
const bcrypt = require("bcryptjs");
const mongoose = require("mongoose");
const { connectDb } = require("../src/config/db");
const { ROLES } = require("../src/config/constants");

const User = require("../src/modules/users/user.model");
const Company = require("../src/modules/companies/company.model");
const Supplier = require("../src/modules/suppliers/supplier.model");
const Product = require("../src/modules/products/product.model");
const Location = require("../src/modules/locations/location.model");
const Warehouse = require("../src/modules/warehouses/warehouse.model");
const Inventory = require("../src/modules/inventory/inventory.model");
const ProductAvailability = require("../src/modules/inventory/productAvailability.model");
const Banner = require("../src/modules/banners/banner.model");
const HomepageConfig = require("../src/modules/homepage/homepage.model");
const Coupon = require("../src/modules/coupons/coupon.model");
const Offer = require("../src/modules/offers/offer.model");

async function upsertUser({ name, email, password, role }) {
  const passwordHash = await bcrypt.hash(password, 10);
  return User.findOneAndUpdate(
    { email },
    { $set: { name, email, passwordHash, role, isActive: true } },
    { upsert: true, new: true, setDefaultsOnInsert: true }
  );
}

async function seed() {
  await connectDb();

  console.log("Seeding users...");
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
  await upsertUser({
    name: "Demo Customer",
    email: "customer@fmcg.local",
    password: "Customer@123",
    role: ROLES.CUSTOMER,
  });

  console.log("Seeding companies...");
  const companyA = await Company.findOneAndUpdate(
    { code: "FRESHCO" },
    {
      $set: {
        name: "FreshCo Foods",
        code: "FRESHCO",
        status: "active",
        description: "Packaged foods & beverages",
      },
    },
    { upsert: true, new: true, setDefaultsOnInsert: true }
  );
  const companyB = await Company.findOneAndUpdate(
    { code: "HOMECARE" },
    {
      $set: {
        name: "HomeCare Essentials",
        code: "HOMECARE",
        status: "active",
        description: "Household FMCG",
      },
    },
    { upsert: true, new: true, setDefaultsOnInsert: true }
  );

  console.log("Seeding suppliers...");
  const supplier = await Supplier.findOneAndUpdate(
    { name: "North Hub Supplier" },
    {
      $set: {
        name: "North Hub Supplier",
        companyId: companyA._id,
        contact: {
          email: "supplier@freshco.local",
          phone: "9999999999",
          address: "Delhi NCR",
        },
        isActive: true,
      },
    },
    { upsert: true, new: true, setDefaultsOnInsert: true }
  );

  console.log("Seeding products...");
  const products = [];
  const productDefs = [
    {
      sku: "FC-COLA-500",
      name: "Classic Cola 500ml",
      brand: "FreshCo",
      category: "Beverages",
      companyId: companyA._id,
      supplierId: supplier._id,
      basePrice: 40,
      mrp: 45,
    },
    {
      sku: "FC-CHIPS-100",
      name: "Salted Chips 100g",
      brand: "FreshCo",
      category: "Snacks",
      companyId: companyA._id,
      supplierId: supplier._id,
      basePrice: 20,
      mrp: 25,
    },
    {
      sku: "HC-DETER-1KG",
      name: "Power Wash Detergent 1kg",
      brand: "HomeCare",
      category: "Household",
      companyId: companyB._id,
      basePrice: 120,
      mrp: 145,
    },
  ];

  for (const def of productDefs) {
    const p = await Product.findOneAndUpdate(
      { sku: def.sku },
      { $set: { ...def, unit: "pcs", isActive: true, images: [] } },
      { upsert: true, new: true, setDefaultsOnInsert: true }
    );
    products.push(p);
  }

  console.log("Seeding location & warehouse...");
  const location = await Location.findOneAndUpdate(
    { pincode: "110001" },
    {
      $set: {
        name: "Delhi CP",
        type: "pincode",
        pincode: "110001",
        city: "New Delhi",
        state: "Delhi",
        serviceable: true,
      },
    },
    { upsert: true, new: true, setDefaultsOnInsert: true }
  );

  const warehouse = await Warehouse.findOneAndUpdate(
    { code: "WH-DEL-01" },
    {
      $set: {
        name: "Delhi Central Warehouse",
        code: "WH-DEL-01",
        locationId: location._id,
        isActive: true,
      },
    },
    { upsert: true, new: true, setDefaultsOnInsert: true }
  );

  console.log("Seeding inventory...");
  for (const p of products) {
    await Inventory.findOneAndUpdate(
      { productId: p._id, warehouseId: warehouse._id },
      { $set: { quantity: 200, reserved: 0 } },
      { upsert: true, new: true, setDefaultsOnInsert: true }
    );
    await ProductAvailability.findOneAndUpdate(
      {
        productId: p._id,
        locationId: location._id,
        warehouseId: warehouse._id,
      },
      { $set: { isAvailable: true } },
      { upsert: true, new: true, setDefaultsOnInsert: true }
    );
  }

  console.log("Seeding CMS...");
  await Banner.findOneAndUpdate(
    { title: "Summer FMCG Sale" },
    {
      $set: {
        title: "Summer FMCG Sale",
        imageUrl: "https://placehold.co/1200x400/0f6b4c/ffffff?text=FMCG+Sale",
        link: "/offers",
        placement: "home_hero",
        sortOrder: 1,
        isActive: true,
      },
    },
    { upsert: true, new: true, setDefaultsOnInsert: true }
  );

  await HomepageConfig.findOneAndUpdate(
    { key: "default" },
    {
      $set: {
        isPublished: true,
        sections: [
          { type: "banners", title: "Highlights", sortOrder: 1, config: {} },
          {
            type: "featured_products",
            title: "Popular picks",
            sortOrder: 2,
            config: { limit: 8 },
          },
          { type: "offers", title: "Offers & sales", sortOrder: 3, config: {} },
        ],
      },
    },
    { upsert: true, new: true, setDefaultsOnInsert: true }
  );

  const now = new Date();
  const nextMonth = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000);

  await Coupon.findOneAndUpdate(
    { code: "WELCOME10" },
    {
      $set: {
        code: "WELCOME10",
        type: "percent",
        value: 10,
        minOrder: 100,
        validFrom: now,
        validTo: nextMonth,
        usageLimit: 1000,
        usedCount: 0,
        isActive: true,
      },
    },
    { upsert: true, new: true, setDefaultsOnInsert: true }
  );

  await Offer.findOneAndUpdate(
    { title: "Snack Attack Sale" },
    {
      $set: {
        title: "Snack Attack Sale",
        description: "10% off snacks",
        discountPercent: 10,
        category: "Snacks",
        productIds: products.filter((p) => p.category === "Snacks").map((p) => p._id),
        startsAt: now,
        endsAt: nextMonth,
        isSale: true,
        isActive: true,
      },
    },
    { upsert: true, new: true, setDefaultsOnInsert: true }
  );

  console.log("Seed complete.");
  console.log("Logins:");
  console.log("  super_admin -> superadmin@fmcg.local / SuperAdmin@123");
  console.log("  admin       -> admin@fmcg.local / Admin@123");
  console.log("  customer    -> customer@fmcg.local / Customer@123");

  await mongoose.disconnect();
}

seed().catch(async (err) => {
  console.error(err);
  await mongoose.disconnect();
  process.exit(1);
});
