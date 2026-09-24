const express = require('express');
const Product = require('../models/Product');
const asyncHandler = require('../utils/asyncHandler');
const { str, isObjectId, escapeRegex } = require('../utils/helpers');

const router = express.Router();

const SORTS = {
  featured: { _id: 1 },
  price_asc: { price: 1 },
  price_desc: { price: -1 },
  rating: { rating: -1 },
};

// GET /api/products?search=&category=&sort=
router.get(
  '/',
  asyncHandler(async (req, res) => {
    const search = str(req.query.search);
    const category = str(req.query.category);
    const sort = SORTS[str(req.query.sort)] || SORTS.featured;

    const filter = {};
    if (category) filter.category = category;
    if (search) {
      const rx = new RegExp(escapeRegex(search), 'i');
      filter.$or = [{ name: rx }, { brand: rx }, { description: rx }];
    }

    const products = await Product.find(filter).sort(sort);
    res.json(products);
  })
);

// GET /api/products/categories  (must be declared before "/:id")
router.get(
  '/categories',
  asyncHandler(async (req, res) => {
    const categories = await Product.distinct('category');
    res.json(categories.sort());
  })
);

// GET /api/products/:id
router.get(
  '/:id',
  asyncHandler(async (req, res) => {
    if (!isObjectId(req.params.id)) return res.status(404).json({ message: 'Product not found' });
    const product = await Product.findById(req.params.id);
    if (!product) return res.status(404).json({ message: 'Product not found' });
    res.json(product);
  })
);

module.exports = router;
