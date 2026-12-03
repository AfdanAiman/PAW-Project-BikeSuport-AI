const ProductModel = require('../models/productModel');
const { Op } = require('sequelize');
const multer = require('multer');
const path = require('path');
const fs = require('fs');

const ALLOWED_CATEGORIES = ['Sparepart', 'Aksesoris', 'E-Bike'];
const MAX_INT = 2147483647;
const MAX_NAME_LENGTH = 150;
const MAX_DESCRIPTION_LENGTH = 2000;

// Konfigurasi Penyimpanan Multer untuk File Upload
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, 'public/uploads/'); // Pastikan folder public/uploads ada
    },
    filename: (req, file, cb) => {
        cb(null, Date.now() + path.extname(file.originalname)); // Penamaan unik
    }
});
const upload = multer({ storage: storage });

const formatRupiah = (number) => {
    return new Intl.NumberFormat('id-ID', {
        style: 'currency',
        currency: 'IDR',
        minimumFractionDigits: 0
    }).format(number);
};

function sanitizeProductInput(body = {}) {
    const name = typeof body.name === 'string' ? body.name.trim() : '';
    const category = typeof body.category === 'string' ? body.category.trim() : '';
    const description = typeof body.description === 'string' ? body.description.trim() : '';

    const rawPrice = body.price;
    const isBlankPrice =
        rawPrice === undefined ||
        rawPrice === null ||
        (typeof rawPrice === 'string' && rawPrice.trim() === '') ||
        typeof rawPrice === 'boolean';

    const parsedPrice = isBlankPrice ? NaN : Number(rawPrice);

    return {
        name,
        price: parsedPrice,
        category,
        description
    };
}

function validateProductInput({ name, price, category, description }) {
    const errors = [];

    if (!name) {
        errors.push('Nama produk wajib diisi.');
    } else if (name.length > MAX_NAME_LENGTH) {
        errors.push(`Nama produk maksimal ${MAX_NAME_LENGTH} karakter.`);
    }

    if (!Number.isInteger(price) || price < 0) {
        errors.push('Harga harus berupa bilangan bulat positif.');
    } else if (price > MAX_INT) {
        errors.push(`Nilai harga terlalu besar (maksimal ${MAX_INT}).`);
    }

    if (!category || !ALLOWED_CATEGORIES.includes(category)) {
        errors.push(`Kategori tidak valid. Pilih salah satu: ${ALLOWED_CATEGORIES.join(', ')}.`);
    }

    if (description.length > MAX_DESCRIPTION_LENGTH) {
        errors.push(`Deskripsi maksimal ${MAX_DESCRIPTION_LENGTH} karakter.`);
    }

    return errors;
}

function cleanupUploadedFile(file) {
    if (!file || !file.path) return;
    fs.unlink(file.path, (err) => {
        if (err && err.code !== 'ENOENT') {
            console.error('[Upload Cleanup] Gagal menghapus file sementara:', err.message);
        }
    });
}

class ProductController {
    // 1. Tampilkan Semua Produk + Fitur Pencarian (Search)
    static async index(req, res) {
        try {
            const searchQuery = req.query.search || '';

            let condition = {};
            if (searchQuery) {
                condition = {
                    name: {
                        [Op.iLike]: `%${searchQuery}%`
                    }
                };
            }

            const products = await ProductModel.findAll({
                where: condition,
                order: [['id', 'ASC']]
            });

            res.render('index', {
                title: 'BikeSupport — Katalog Sparepart & E-Bike',
                products: products,
                searchQuery: searchQuery,
                formatRupiah: formatRupiah
            });
        } catch (error) {
            res.status(500).send("Gagal memuat data produk: " + error.message);
        }
    }

    // 2. Detail Produk
    static async detail(req, res) {
        try {
            const product = await ProductModel.findByPk(req.params.id);
            if (!product) return res.status(404).send('Produk tidak ditemukan');

            res.render('detail', {
                title: `${product.name} — BikeSupport`,
                product: product,
                formatRupiah: formatRupiah
            });
        } catch (error) {
            res.status(500).send("Gagal memuat detail produk: " + error.message);
        }
    }

    // 3. Render Form Tambah Produk
    static renderCreateForm(req, res) {
        res.render('create', { title: 'Tambah Produk Baru — BikeSupport' });
    }

    // 4. Proses Tambah Produk (Create) - Mendukung Upload Foto
    static create = [
        upload.single('image'),
        async (req, res) => {
            try {
                const cleanInput = sanitizeProductInput(req.body);
                const errors = validateProductInput(cleanInput);

                if (errors.length > 0) {
                    cleanupUploadedFile(req.file);
                    return res.status(400).send(`Validasi gagal: ${errors.join(' ')}`);
                }

                const imagePath = req.file ? `/uploads/${req.file.filename}` : null;

                await ProductModel.create({
                    name: cleanInput.name,
                    price: cleanInput.price,
                    category: cleanInput.category,
                    description: cleanInput.description || null,
                    image: imagePath
                });

                res.redirect('/');
            } catch (error) {
                cleanupUploadedFile(req.file);
                res.status(500).send("Gagal menambah produk: " + error.message);
            }
        }
    ];

    // 5. Render Form Edit Produk
    static async renderEditForm(req, res) {
        try {
            const product = await ProductModel.findByPk(req.params.id);
            if (!product) return res.status(404).send('Produk tidak ditemukan');

            res.render('edit', {
                title: `Edit ${product.name} — BikeSupport`,
                product: product
            });
        } catch (error) {
            res.status(500).send("Gagal memuat form edit: " + error.message);
        }
    }

    // 6. Proses Update Produk (Update) - Mendukung Upload Foto Baru
    static update = [
        upload.single('image'),
        async (req, res) => {
            try {
                const product = await ProductModel.findByPk(req.params.id);
                if (!product) {
                    cleanupUploadedFile(req.file);
                    return res.status(404).send('Produk tidak ditemukan');
                }

                const cleanInput = sanitizeProductInput(req.body);
                const errors = validateProductInput(cleanInput);

                if (errors.length > 0) {
                    cleanupUploadedFile(req.file);
                    return res.status(400).send(`Validasi gagal: ${errors.join(' ')}`);
                }

                const updateData = {
                    name: cleanInput.name,
                    price: cleanInput.price,
                    category: cleanInput.category,
                    description: cleanInput.description || null
                };

                if (req.file) {
                    updateData.image = `/uploads/${req.file.filename}`;
                }

                await product.update(updateData);
                res.redirect('/');
            } catch (error) {
                cleanupUploadedFile(req.file);
                res.status(500).send("Gagal memperbarui produk: " + error.message);
            }
        }
    ];

    // 7. Proses Hapus Produk (Delete)
    static async delete(req, res) {
        try {
            const product = await ProductModel.findByPk(req.params.id);
            if (!product) return res.status(404).send('Produk tidak ditemukan');

            await product.destroy();
            res.redirect('/');
        } catch (error) {
            res.status(500).send("Gagal menghapus produk: " + error.message);
        }
    }
}

module.exports = ProductController;