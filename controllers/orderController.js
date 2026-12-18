const orderService = require('../services/order.service');
const telegramService = require('../services/telegram.service');

exports.listOrders = async (req, res) => {
  try {
    const orders = await orderService.getAllOrders();
    res.render('orders/index', {
      title: 'Kelola Pesanan Masuk — Admin BikeSupport',
      orders
    });
  } catch (err) {
    console.error(err);
    res.status(500).send('Gagal memuat data pesanan.');
  }
};

exports.createOrder = async (req, res) => {
  try {
    const { buyerName, buyerPhone, productName, quantity, totalPrice } = req.body;
    const newOrder = await orderService.createOrder({
      buyerName,
      buyerPhone,
      productName,
      quantity,
      totalPrice
    });

    await telegramService.notifyNewOrder(newOrder);
    res.redirect('/');
  } catch (err) {
    console.error(err);
    res.status(500).send('Gagal membuat pesanan.');
  }
};

exports.updateStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;
    await orderService.updateOrderStatus(id, status);
    res.redirect('/admin/pesanan');
  } catch (err) {
    console.error(err);
    res.status(500).send('Gagal memperbarui status pesanan.');
  }
};

exports.deleteOrder = async (req, res) => {
  try {
    const { id } = req.params;
    await orderService.deleteOrder(id);
    res.redirect('/admin/pesanan');
  } catch (err) {
    console.error(err);
    res.status(500).send('Gagal menghapus pesanan.');
  }
};