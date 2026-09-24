const express = require('express');
const Order = require('../models/Order');
const Product = require('../models/Product');
const protect = require('../middleware/auth');
const asyncHandler = require('../utils/asyncHandler');
const { str, isObjectId, round2 } = require('../utils/helpers');

const router = express.Router();

// Shipping rules. The server always recalculates prices itself; it never trusts totals sent by the browser.
const FREE_SHIPPING_OVER = 100;
const FLAT_SHIPPING = 5;
const MAX_QTY_PER_ITEM = 10;

async function releaseStock(reserved) {
  await Promise.all(reserved.map((r) => Product.updateOne({ _id: r.id }, { $inc: { stock: r.qty } })));
}

// POST /api/orders  - place an order
router.post(
  '/',
  protect,
  asyncHandler(async (req, res) => {
    const { items, shippingAddress = {}, paymentMethod } = req.body;

    if (!Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ message: 'Your cart is empty' });
    }

    const shipping = {
      fullName: str(shippingAddress.fullName),
      phone: str(shippingAddress.phone),
      address: str(shippingAddress.address),
      city: str(shippingAddress.city),
      postalCode: str(shippingAddress.postalCode),
    };
    if (!shipping.fullName || !shipping.phone || !shipping.address || !shipping.city) {
      return res.status(400).json({ message: 'Full name, phone, address and city are required' });
    }
    if (!['cod', 'card'].includes(paymentMethod)) {
      return res.status(400).json({ message: 'Choose a payment method' });
    }

    // Validate items and merge duplicates
    const qtyById = new Map();
    for (const item of items) {
      const id = item && item.productId;
      const qty = item && item.qty;
      if (!isObjectId(id) || !Number.isInteger(qty) || qty < 1) {
        return res.status(400).json({ message: 'One of the items in your cart is invalid' });
      }
      qtyById.set(id, (qtyById.get(id) || 0) + qty);
    }
    for (const qty of qtyById.values()) {
      if (qty > MAX_QTY_PER_ITEM) {
        return res.status(400).json({ message: `You can order up to ${MAX_QTY_PER_ITEM} of each item` });
      }
    }

    const products = await Product.find({ _id: { $in: [...qtyById.keys()] } });
    if (products.length !== qtyById.size) {
      return res.status(400).json({ message: 'Some products in your cart are no longer available' });
    }

    // Reserve stock. Each update only succeeds if enough stock is left, so two shoppers
    // can never buy the last item at the same time.
    const reserved = [];
    for (const product of products) {
      const qty = qtyById.get(product.id);
      const result = await Product.updateOne(
        { _id: product._id, stock: { $gte: qty } },
        { $inc: { stock: -qty } }
      );
      if (result.modifiedCount !== 1) {
        await releaseStock(reserved);
        return res.status(409).json({ message: `Not enough stock for "${product.name}"` });
      }
      reserved.push({ id: product._id, qty });
    }

    try {
      const orderItems = products.map((p) => ({
        product: p._id,
        name: p.name,
        image: p.image,
        price: p.price,
        qty: qtyById.get(p.id),
      }));
      const itemsPrice = round2(orderItems.reduce((sum, i) => sum + i.price * i.qty, 0));
      const shippingPrice = itemsPrice >= FREE_SHIPPING_OVER ? 0 : FLAT_SHIPPING;

      const order = await Order.create({
        user: req.user._id,
        items: orderItems,
        shippingAddress: shipping,
        paymentMethod,
        itemsPrice,
        shippingPrice,
        totalPrice: round2(itemsPrice + shippingPrice),
      });
      res.status(201).json(order);
    } catch (err) {
      await releaseStock(reserved); // put the stock back if the order could not be saved
      throw err;
    }
  })
);

// GET /api/orders/mine  - the logged-in user's orders, newest first
router.get(
  '/mine',
  protect,
  asyncHandler(async (req, res) => {
    const orders = await Order.find({ user: req.user._id }).sort({ createdAt: -1 });
    res.json(orders);
  })
);

// GET /api/orders/:id  - a single order (only its owner can view it)
router.get(
  '/:id',
  protect,
  asyncHandler(async (req, res) => {
    if (!isObjectId(req.params.id)) return res.status(404).json({ message: 'Order not found' });
    const order = await Order.findOne({ _id: req.params.id, user: req.user._id });
    if (!order) return res.status(404).json({ message: 'Order not found' });
    res.json(order);
  })
);

module.exports = router;
