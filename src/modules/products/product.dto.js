function toCustomerProduct(doc) {
  if (!doc) return null;
  const p = doc.toObject ? doc.toObject() : { ...doc };
  delete p.companyId;
  delete p.supplierId;
  delete p.tallyItemId;
  return {
    id: p._id,
    name: p.name,
    sku: p.sku,
    brand: p.brand,
    category: p.category,
    images: p.images || [],
    basePrice: p.basePrice,
    mrp: p.mrp,
    unit: p.unit,
    description: p.description,
    isActive: p.isActive,
    createdAt: p.createdAt,
    updatedAt: p.updatedAt,
  };
}

function toAdminProduct(doc) {
  if (!doc) return null;
  const p = doc.toObject ? doc.toObject() : { ...doc };
  return {
    id: p._id,
    name: p.name,
    sku: p.sku,
    brand: p.brand,
    category: p.category,
    images: p.images || [],
    companyId: p.companyId,
    supplierId: p.supplierId,
    basePrice: p.basePrice,
    mrp: p.mrp,
    unit: p.unit,
    description: p.description,
    isActive: p.isActive,
    tallyItemId: p.tallyItemId,
    createdAt: p.createdAt,
    updatedAt: p.updatedAt,
  };
}

module.exports = { toCustomerProduct, toAdminProduct };
