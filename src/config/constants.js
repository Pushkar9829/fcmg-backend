const ROLES = {
  SUPER_ADMIN: "super_admin",
  ADMIN: "admin",
  CUSTOMER: "customer",
};

const ADMIN_ROLES = [ROLES.SUPER_ADMIN, ROLES.ADMIN];

const ORDER_STATUS = {
  PENDING: "pending",
  CONFIRMED: "confirmed",
  PACKED: "packed",
  SHIPPED: "shipped",
  DELIVERED: "delivered",
  CANCELLED: "cancelled",
};

const COUPON_TYPES = {
  PERCENT: "percent",
  FIXED: "fixed",
};

const PRODUCT_CATEGORIES = [
  "Beverages",
  "Snacks",
  "Dairy",
  "Personal Care",
  "Household",
  "Packaged Food",
  "Other",
];

module.exports = {
  ROLES,
  ADMIN_ROLES,
  ORDER_STATUS,
  COUPON_TYPES,
  PRODUCT_CATEGORIES,
};
