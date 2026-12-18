const Order = require('../models/orderModel');

async function getAllOrders() {
  return Order.findAll({ order: [['createdAt', 'DESC']] });
}

async function createOrder({ buyerName, buyerPhone, productName, quantity, totalPrice }) {
  return Order.create({
    buyerName,
    buyerPhone,
    productName,
    quantity,
    totalPrice
  });
}

async function updateOrderStatus(id, status) {
  return Order.update({ status }, { where: { id } });
}

async function deleteOrder(id) {
  return Order.destroy({ where: { id } });
}

async function getOrderSummary() {
  const orders = await getAllOrders();
  const pendingCount = orders.filter((o) => o.status === 'Pending').length;
  return {
    total: orders.length,
    pending: pendingCount,
    latest: orders.slice(0, 5)
  };
}

module.exports = {
  getAllOrders,
  createOrder,
  updateOrderStatus,
  deleteOrder,
  getOrderSummary
};