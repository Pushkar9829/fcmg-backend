const express = require("express");
const cors = require("cors");

const { notFoundHandler, errorHandler } = require("./middleware/error");

const authRoutes = require("./modules/auth/auth.routes");
const companyRoutes = require("./modules/companies/company.routes");
const supplierRoutes = require("./modules/suppliers/supplier.routes");
const productRoutes = require("./modules/products/product.routes");
const locationRoutes = require("./modules/locations/location.routes");
const warehouseRoutes = require("./modules/warehouses/warehouse.routes");
const inventoryRoutes = require("./modules/inventory/inventory.routes");
const cartRoutes = require("./modules/cart/cart.routes");
const wishlistRoutes = require("./modules/wishlist/wishlist.routes");
const couponRoutes = require("./modules/coupons/coupon.routes");
const offerRoutes = require("./modules/offers/offer.routes");
const orderRoutes = require("./modules/orders/order.routes");
const checkoutRoutes = require("./modules/checkout/checkout.routes");
const homepageRoutes = require("./modules/homepage/homepage.routes");
const bannerRoutes = require("./modules/banners/banner.routes");
const auditRoutes = require("./modules/audit/audit.routes");
const tallyRoutes = require("./modules/tally/tally.routes");

const app = express();

app.use(cors());
app.use(express.json({ limit: "10mb" }));

app.get("/api/health", (_req, res) => {
  res.json({ success: true, data: { status: "ok", service: "fmcg-api" } });
});

app.use("/api/auth", authRoutes);

app.use("/api/admin/companies", companyRoutes);
app.use("/api/admin/suppliers", supplierRoutes);
app.use("/api/admin/products", productRoutes.adminRouter);
app.use("/api/admin/locations", locationRoutes);
app.use("/api/admin/warehouses", warehouseRoutes);
app.use("/api/admin/inventory", inventoryRoutes);
app.use("/api/admin/coupons", couponRoutes.adminRouter);
app.use("/api/admin/offers", offerRoutes.adminRouter);
app.use("/api/admin/orders", orderRoutes.adminRouter);
app.use("/api/admin/homepage", homepageRoutes.adminRouter);
app.use("/api/admin/banners", bannerRoutes.adminRouter);
app.use("/api/admin/audit-logs", auditRoutes);
app.use("/api/admin/tally", tallyRoutes);

app.use("/api/products", productRoutes.publicRouter);
app.use("/api/locations", locationRoutes);
app.use("/api/cart", cartRoutes);
app.use("/api/wishlist", wishlistRoutes);
app.use("/api/coupons", couponRoutes.publicRouter);
app.use("/api/offers", offerRoutes.publicRouter);
app.use("/api/orders", orderRoutes.customerRouter);
app.use("/api/checkout", checkoutRoutes);
app.use("/api/homepage", homepageRoutes.publicRouter);
app.use("/api/banners", bannerRoutes.publicRouter);

app.use(notFoundHandler);
app.use(errorHandler);

module.exports = app;
