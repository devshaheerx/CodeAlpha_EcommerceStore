// Fills the products collection with a starter catalogue.
// Run once with:  npm run seed
//
// It first tries to pull fresh product data from the free DummyJSON API. If that
// request fails for any reason (no internet, firewall, antivirus, restrictive
// network), it falls back to the bundled catalogue in ./seed-data.json, so
// seeding always works even with no internet access at all.
require('dotenv').config();
const mongoose = require('mongoose');
const connectDB = require('./config/db');
const Product = require('./models/Product');
const fallbackCatalogue = require('./seed-data.json');

const CATEGORIES = [
  'smartphones',
  'laptops',
  'mens-watches',
  'womens-watches',
  'sunglasses',
  'furniture',
  'home-decoration',
  'kitchen-accessories',
  'beauty',
  'sports-accessories',
];
const PER_CATEGORY = 6;

async function fetchFromDummyJson() {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 8000);
  try {
    const res = await fetch('https://dummyjson.com/products?limit=0', { signal: controller.signal });
    if (!res.ok) throw new Error(`DummyJSON responded with ${res.status}`);
    const { products } = await res.json();

    let picked = [];
    for (const category of CATEGORIES) {
      picked.push(...products.filter((p) => p.category === category).slice(0, PER_CATEGORY));
    }
    if (picked.length === 0) picked = products.slice(0, 48); // category names changed upstream

    return picked.map((p) => ({
      name: p.title,
      description: p.description,
      price: p.price,
      category: p.category,
      brand: p.brand || '',
      image: p.thumbnail,
      rating: p.rating,
      stock: p.stock,
    }));
  } finally {
    clearTimeout(timeout);
  }
}

async function loadCatalogue() {
  try {
    const products = await fetchFromDummyJson();
    console.log(`Fetched ${products.length} live products from DummyJSON.`);
    return products;
  } catch (err) {
    console.log(`Could not reach DummyJSON (${err.message}). Using the bundled offline catalogue instead.`);
    return fallbackCatalogue;
  }
}

(async () => {
  try {
    await connectDB();
    const catalogue = await loadCatalogue();
    await Product.deleteMany({});
    await Product.insertMany(catalogue);
    console.log(`Seeded ${catalogue.length} products.`);
  } catch (err) {
    console.error('Seeding failed:', err.message);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
})();
