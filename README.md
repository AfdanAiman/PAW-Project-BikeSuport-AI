Aplikasi web e-commerce dan manajemen katalog **sparepart sepeda & E-Bike** berbasis arsitektur MVC (*Model-View-Controller*) dengan dukungan REST API, panel admin, asisten chatbot AI (**Google Gemini**), serta integrasi notifikasi otomatis dan perintah admin melalui **Telegram Bot** (*Long Polling*).

---

## Fitur Utama

- **Katalog Produk & Pemesanan:** Menampilkan daftar sparepart dan aksesoris sepeda dengan harga Rupiah, kategori, deskripsi, serta alur pemesanan pelanggan.
- **Kontrol Status Toko:** Pengaturan operasional toko (**BUKA / TUTUP**) beserta pesan keterangan dan jadwal buka kembali melalui file konfigurasi lokal.
- **Panel Admin:** Autentikasi berbasis *session* untuk mengelola pesanan masuk dan memperbarui status pesanan (`Pending`, `Dikonfirmasi`, `Diproses`, `Selesai`).
- **REST API:** Endpoint JSON untuk mengakses data produk, status server, dan interaksi chatbot.
- **Asisten AI (Week 13):** Chatbot berbasis **Google Gemini (`gemini-3.5-flash-lite`)** yang menjawab pertanyaan pelanggan berdasarkan data produk dan status toko langsung dari database.
- **Integrasi Telegram Bot (Week 14):** Notifikasi otomatis pesanan baru ke Telegram admin serta perintah interaktif (`/start`, `/produk`, `/pesanan`, `/status`) menggunakan mekanisme *Long Polling* dengan penerapan prinsip **DRY** (*service layer* bersama).

---

## Teknologi yang Digunakan

| Layer | Teknologi |
| :--- | :--- |
| **Backend** | Node.js, Express.js |
| **View Engine** | EJS |
| **Database & ORM** | PostgreSQL, Sequelize |
| **Integrasi AI** | Google Gemini API (`gemini-3.5-flash-lite`) |
| **Bot Messaging** | Telegram Bot API (`node-telegram-bot-api` v2, *Long Polling*) |
| **Autentikasi & Session** | `express-session` |

---

## Struktur Proyek

```text
PAW7/
├── config/
│   ├── appconfig.js
│   ├── database.js
│   └── gemini.js
├── controllers/
│   ├── apiController.js
│   ├── chat.controller.js
│   ├── orderController.js
│   └── productController.js
├── data/
│   └── store-status.json
├── middlewares/
│   ├── authMiddleware.js
│   ├── logger.js
│   ├── storeStatus.js
│   └── validateChatInput.js
├── models/
│   ├── orderModel.js
│   └── productModel.js
├── public/
├── routes/
│   ├── apiRoutes.js
│   ├── chat.routes.js
│   ├── orderRoutes.js
│   ├── storeRoutes.js
│   └── webRoutes.js
├── services/
│   ├── gemini.service.js
│   ├── order.service.js
│   ├── product.service.js
│   ├── storeStatus.service.js
│   └── telegram.service.js
├── views/
├── tugas/
│   ├── week13-tugas.md
│   └── week14-tugas.md
├── tests/
├── app.js
└── package.json
```

---

## Instalasi & Menjalankan Secara Lokal

### 1. Clone Repositori & Pasang Dependensi

```bash
git clone <url-repositori-github>
cd <nama-folder-repo>
npm install
```

### 2. Konfigurasi Environment (`.env`)

Buat file `.env` di direktori root proyek. Jangan pernah mengunggah token, API key, atau kredensial asli ke GitHub.

```env
PORT=3000
SESSION_SECRET=ganti_dengan_secret_yang_aman
ADMIN_USERNAME=admin
ADMIN_PASSWORD=ganti_dengan_password_admin
STORE_OPEN=true

# Konfigurasi koneksi PostgreSQL (sesuaikan dengan config/database.js)

# Google Gemini AI (Week 13)
GEMINI_API_KEY=your_gemini_api_key

# Telegram Bot API (Week 14)
TELEGRAM_BOT_TOKEN=your_telegram_bot_token
TELEGRAM_CHAT_ID=your_telegram_chat_id
```

### 3. Jalankan Aplikasi

Pastikan layanan **PostgreSQL** sudah aktif, lalu jalankan:

```bash
node app.js
```

Saat berhasil berjalan, tabel database akan disinkronkan secara otomatis (termasuk *seeding* 5 produk awal jika tabel masih kosong), server aktif di `http://localhost:3000`, dan bot Telegram mulai melakukan *Long Polling*.

---

## Daftar Endpoint Utama

| Method | Endpoint | Keterangan |
| :---: | :--- | :--- |
| `GET` | `/` | Halaman utama & katalog produk |
| `GET` / `POST` | `/login` | Halaman dan proses login admin |
| `GET` | `/logout` | Logout admin dan hapus *session* |
| `GET` | `/admin/pesanan` | Kelola pesanan masuk (khusus admin) |
| `GET` | `/api/produk` | Mengambil seluruh data produk dalam format JSON |
| `GET` | `/api/status` | Mengecek status server *(sesuaikan path jika berbeda di `routes/apiRoutes.js`)* |
| `POST` | `/api/chat` | Endpoint interaksi asisten chatbot Gemini AI |

> Endpoint CRUD dan manajemen pesanan/status toko lainnya didefinisikan pada `routes/apiRoutes.js`, `routes/orderRoutes.js`, dan `routes/storeRoutes.js`.

---

## Perintah Telegram Bot

Bot menggunakan **Long Polling** untuk menerima perintah berikut:

| Command | Akses | Deskripsi |
| :--- | :---: | :--- |
| `/start` | Publik | Menampilkan panduan penggunaan bot |
| `/produk` | Publik | Menampilkan daftar produk dan harga aktual dari PostgreSQL |
| `/pesanan` | Admin | Menampilkan ringkasan dan 5 pesanan terbaru |
| `/status` | Admin | Menampilkan status operasional toko dan statistik aplikasi |


## Laporan Praktikum

- [Evaluasi Integrasi AI Generatif (Week 13)](tugas/week13-tugas.md)
- [Implementasi Integrasi Telegram Bot (Week 14)](tugas/week14-tugas.md)

---

## Pengembang

- **Nama:** Afdan Aiman Saputra
- **NIM:** 20240140202
- **Program Studi:** Teknologi Informasi (Kelas D) — Universitas Muhammadiyah Yogyakarta
