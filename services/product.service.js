const ProductModel = require('../models/productModel');

async function getAllProducts() {
  return ProductModel.findAll({ order: [['id', 'ASC']] });
}

module.exports = {
  getAllProducts
};