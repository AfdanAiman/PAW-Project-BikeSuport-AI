const { Bot } = require('node-telegram-bot-api');
const orderService = require('./order.service');
const productService = require('./product.service');
const storeStatusService = require('./storeStatus.service');
const { formatRupiah } = require('../utils/helpers');

let bot = null;

function isAdminChat(chatId) {
  const adminChatId = process.env.TELEGRAM_CHAT_ID;
  if (!adminChatId || chatId == null) return false;
  return String(chatId) === String(adminChatId).trim();
}

function initTelegramBot() {
  if (bot) return bot;

  const token = process.env.TELEGRAM_BOT_TOKEN;
  if (!token) {
    console.warn('[Telegram] TELEGRAM_BOT_TOKEN belum diisi di .env — bot tidak dijalankan.');
    return null;
  }

  bot = new Bot(token);

  bot.catch((err) => {
    console.error('[Telegram] Handler error:', err.message);
  });

  bot.command('start', async (ctx) => {
    const text = [
      'Halo! Selamat datang di *BikeSupport Admin Bot*.',
      '',
      'Daftar perintah yang tersedia:',
      '/start - Menampilkan panduan bot',
      '/produk - Menampilkan daftar produk & harga dari database',
      '/pesanan - Menampilkan ringkasan & 5 pesanan terbaru (Khusus Admin)',
      '/status - Menampilkan status toko & statistik aplikasi (Khusus Admin)'
    ].join('\n');

    await ctx.reply(text, { parse_mode: 'Markdown' });
  });

  bot.command('produk', async (ctx) => {
    try {
      const products = await productService.getAllProducts();
      if (products.length === 0) {
        return ctx.reply('Belum ada produk yang terdaftar di database.');
      }

      const list = products
        .map((p, index) => `${index + 1}. *${p.name}* (${p.category})\n   Harga: ${formatRupiah(Number(p.price))}`)
        .join('\n\n');

      await ctx.reply(
        `*DAFTAR PRODUK BIKESUPPORT*\n\n${list}\n\nTotal produk: ${products.length}`,
        { parse_mode: 'Markdown' }
      );
    } catch (err) {
      console.error('[Telegram] Gagal memproses /produk:', err.message);
      await ctx.reply('Terjadi kesalahan saat mengambil data produk.');
    }
  });

  bot.command('pesanan', async (ctx) => {
    const chatId = ctx.chat?.id;
    if (!isAdminChat(chatId)) {
      return ctx.reply('Akses ditolak. Perintah ini hanya dapat digunakan oleh admin BikeSupport.');
    }

    try {
      const summary = await orderService.getOrderSummary();
      if (summary.total === 0) {
        return ctx.reply('Belum ada pesanan masuk di database.');
      }

      const list = summary.latest
        .map((o) => [
          `• *ORD-${String(o.id).padStart(3, '0')}* (${o.status})`,
          `  Pelanggan: ${o.buyerName} (${o.buyerPhone})`,
          `  Produk: ${o.productName} x${o.quantity}`,
          `  Total: ${formatRupiah(Number(o.totalPrice))}`
        ].join('\n'))
        .join('\n\n');

      const text = [
        '*RINGKASAN PESANAN BIKESUPPORT*',
        `Total Pesanan: ${summary.total}`,
        `Menunggu Konfirmasi (Pending): ${summary.pending}`,
        '',
        '*5 Pesanan Terbaru:*',
        list
      ].join('\n');

      await ctx.reply(text, { parse_mode: 'Markdown' });
    } catch (err) {
      console.error('[Telegram] Gagal memproses /pesanan:', err.message);
      await ctx.reply('Terjadi kesalahan saat mengambil data pesanan.');
    }
  });

  bot.command('status', async (ctx) => {
    const chatId = ctx.chat?.id;
    if (!isAdminChat(chatId)) {
      return ctx.reply('Akses ditolak. Perintah ini hanya dapat digunakan oleh admin BikeSupport.');
    }

    try {
      const [products, summary] = await Promise.all([
        productService.getAllProducts(),
        orderService.getOrderSummary()
      ]);
      const storeText = storeStatusService.getStatusText();

      const text = [
        '*STATUS TOKO BIKESUPPORT*',
        '',
        `Status Operasional: ${storeText}`,
        `Jumlah Produk: ${products.length}`,
        `Total Pesanan: ${summary.total}`,
        `Pesanan Pending: ${summary.pending}`
      ].join('\n');

      await ctx.reply(text, { parse_mode: 'Markdown' });
    } catch (err) {
      console.error('[Telegram] Gagal memproses /status:', err.message);
      await ctx.reply('Terjadi kesalahan saat mengambil status toko.');
    }
  });

  bot.startPolling().catch((err) => {
    console.error('[Telegram] Polling error:', err.message);
  });
  console.log('[Telegram] Bot aktif menggunakan mekanisme Long Polling.');

  return bot;
}

async function notifyNewOrder(order) {
  const chatId = process.env.TELEGRAM_CHAT_ID;
  if (!bot || !chatId) {
    console.warn('[Telegram] Notifikasi dilewati: bot atau TELEGRAM_CHAT_ID belum dikonfigurasi.');
    return false;
  }

  const orderCode = `ORD-${String(order.id).padStart(3, '0')}`;
  const message = [
    '*PESANAN BARU*',
    '',
    `Nomor Pesanan: ${orderCode}`,
    `Nama Pelanggan: ${order.buyerName}`,
    `No. WhatsApp/HP: ${order.buyerPhone}`,
    `Produk: ${order.productName}`,
    `Jumlah: ${order.quantity}`,
    `Total: ${formatRupiah(Number(order.totalPrice))}`,
    '',
    `Status: ${order.status || 'Pending'}`
  ].join('\n');

  try {
    await bot.api.sendMessage({
      chat_id: chatId,
      text: message,
      parse_mode: 'Markdown'
    });
    console.log(`[Telegram] Notifikasi pesanan ${orderCode} berhasil dikirim.`);
    return true;
  } catch (err) {
    console.error(`[Telegram] Gagal mengirim notifikasi pesanan ${orderCode}:`, err.message);
    return false;
  }
}

module.exports = {
  initTelegramBot,
  notifyNewOrder
};