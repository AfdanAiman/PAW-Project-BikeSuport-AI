![alt text](image.png)
![alt text](image-1.png)
![alt text](image-2.png)
![alt text](image-3.png)

//01-validasi-devtools
![alt text](image-4.png)
//02-sanitasi.
![alt text](image-5.png)
//03-escaping
![alt text](image-6.png)
//04-sqli
![alt text](image-7.png)
//
![alt text](image-8.png)

# Laporan Praktikum PPAW Week 12 — Keamanan Aplikasi Web (BikeSupport)

- **Nama / NIM:** Afdan Aiman Saputra / 20240140202

## Mekanisme Keamanan yang Diterapkan

- **Validasi Input Server-Side (`controllers/productController.js`)**: Memeriksa kelengkapan dan tipe data input, membersihkan spasi berlebih (`.trim()`), memvalidasi batas maksimum integer (`MAX_INT = 2147483647`), serta membatasi nilai kategori sebelum operasi database.
- **Sanitasi Input**: Membersihkan spasi di awal dan akhir input string menggunakan `.trim()` sebelum diproses/disimpan ke database.
- **Output Escaping di Template EJS (`<%= ... %>`)**: Merender nilai input/pencarian/produk melalui tag `<%= %>` sehingga karakter khusus HTML di-escape dan tidak dijalankan sebagai markup/skrip.
- **Query Terparameterisasi Sequelize**: Memakai parameterisasi/operator Sequelize (seperti `Op.iLike`) pada query pencarian sehingga input pengguna tidak menyatu sebagai perintah SQL.
- **Penanganan Input Widget Chat**: Pesan pada widget *Asisten BikeSupport* tampil sebagai teks biasa tanpa memunculkan popup/eksekusi skrip saat diuji dengan payload XSS.

---

## Hasil 5 Pengujian Keamanan

### 1. Pengujian Validasi Input
- **Langkah Uji:** Melepas atribut validasi HTML (`required`, `min`) lewat DevTools lalu mengirim `POST /tambah-produk` dengan harga `999999999999999` (melebihi batas `2147483647`).
- **Hasil:** Server merespons dengan status `400 (Bad Request)` dan pesan `Validasi gagal: Nilai harga terlalu besar (maksimal 2147483647).` Data gagal/tidak tersimpan ke database.

![Pengujian Validasi Input](image-4.png)

### 2. Pengujian Sanitasi Input
- **Langkah Uji:** Mengirim data produk baru (`<b>tes</b>`, harga `50000`, kategori `Sparepart`, serta deskripsi dengan spasi di awal dan akhir).
- **Hasil:** Spasi di awal dan akhir terhapus oleh `.trim()`, sedangkan karakter `<b>tes</b>` tampil sebagai teks biasa pada katalog karena di-escape saat dirender oleh EJS (`<%= %>`).

![Pengujian Sanitasi Input](image-5.png)

### 3. Pengujian HTML Escaping
- **Langkah Uji:** Memasukkan payload `<img src=x onerror=alert(1)>` pada kolom pencarian katalog (`/search?...`).
- **Hasil:** Payload tampil sebagai teks biasa pada halaman tanpa memicu `alert(1)` maupun menyisipkan elemen `<img>` aktif ke DOM.

![Pengujian HTML Escaping](image-6.png)

### 4. Pengujian SQL Injection
- **Langkah Uji:** Memasukkan payload `' OR '1'='1` pada kolom pencarian katalog (`/search?...`).
- **Hasil:** Input dibaca sebagai nilai pencarian biasa oleh query terparameterisasi Sequelize, tidak mengubah kondisi `WHERE` SQL menjadi selalu benar, dan menampilkan `Produk Tidak Ditemukan`.

![Pengujian SQL Injection](image-7.png)

### 5. Pengujian XSS pada Widget Chat
- **Langkah Uji:** Mengirimkan payload `<script>alert('XSS')</script>` ke widget *Asisten BikeSupport*.
- **Hasil:** Pesan tampil sebagai teks polos di riwayat chat tanpa memunculkan popup `alert` atau mengeksekusi kode JavaScript.

![Pengujian XSS pada Widget Chat](image-8.png)

---

## Catatan Tambahan & Tindak Lanjut
- Pastikan seluruh komponen yang merender input/respons dinamis di frontend/EJS tetap menggunakan escaping (`<%= %>` / `textContent`) secara konsisten.
- Verifikasi lanjutan dapat dilakukan pada validasi field lain (harga negatif/nol, validasi file upload Multer) serta pengecekan hak akses rute admin.