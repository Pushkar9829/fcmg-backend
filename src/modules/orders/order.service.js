const orderRepository = require("./order.repository");
const auditService = require("../audit/audit.service");
const AppError = require("../../shared/AppError");
const { getPagination } = require("../../shared/pagination");
const { ORDER_STATUS } = require("../../config/constants");

async function listMine(userId, query = {}) {
  const { page, limit, skip } = getPagination(query);
  const { items, total } = await orderRepository.listByUser(userId, {
    skip,
    limit,
  });
  return { items, total, page, limit };
}

async function getMine(userId, id) {
  const order = await orderRepository.findById(id);
  const ownerId = order?.userId?._id || order?.userId;
  if (!order || !ownerId || ownerId.toString() !== userId.toString()) {
    throw new AppError("Order not found", 404);
  }
  return order;
}

async function adminList(query = {}) {
  const { page, limit, skip } = getPagination(query);
  const filter = {};
  if (query.status) filter.status = query.status;
  if (query.userId) filter.userId = query.userId;
  const { items, total } = await orderRepository.listAll(filter, {
    skip,
    limit,
  });
  return { items, total, page, limit };
}

async function adminGet(id) {
  const order = await orderRepository.findById(id);
  if (!order) throw new AppError("Order not found", 404);
  return order;
}

async function updateStatus(id, status, actor, meta = {}) {
  if (!Object.values(ORDER_STATUS).includes(status)) {
    throw new AppError("Invalid status", 400);
  }
  const before = await adminGet(id);
  const order = await orderRepository.updateById(id, { status });
  await auditService.log({
    actorId: actor._id,
    action: "ORDER_STATUS_UPDATE",
    entity: "Order",
    entityId: id,
    before: { status: before.status },
    after: { status: order.status },
    ip: meta.ip,
  });
  return order;
}

module.exports = {
  listMine,
  getMine,
  adminList,
  adminGet,
  updateStatus,
};
