/**
 * Stub Tally adapter — replace with real Tally ERP integration later.
 * Keep the same method signatures.
 */
async function fetchProducts() {
  return [
    {
      tallyItemId: "TALLY-1001",
      sku: "TLY-BISC-200",
      name: "Crunch Biscuits 200g",
      brand: "CrunchCo",
      category: "Snacks",
      basePrice: 35,
      mrp: 40,
      unit: "pcs",
      companyCode: "CRUNCH",
      companyName: "Crunch Foods Pvt Ltd",
    },
    {
      tallyItemId: "TALLY-1002",
      sku: "TLY-TEA-500",
      name: "Morning Tea 500g",
      brand: "Leafy",
      category: "Beverages",
      basePrice: 180,
      mrp: 210,
      unit: "pcs",
      companyCode: "LEAFY",
      companyName: "Leafy Beverages Ltd",
    },
    {
      tallyItemId: "TALLY-1003",
      sku: "TLY-SOAP-100",
      name: "Fresh Care Soap 100g",
      brand: "FreshCare",
      category: "Personal Care",
      basePrice: 28,
      mrp: 32,
      unit: "pcs",
      companyCode: "FCARE",
      companyName: "FreshCare Consumer Goods",
    },
  ];
}

module.exports = { fetchProducts };
