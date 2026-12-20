const usd = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' });
export const money = (n) => usd.format(n);

// "mens-watches" becomes "Mens watches"
export function prettyCategory(slug = '') {
  const text = slug.replace(/-/g, ' ');
  return text.charAt(0).toUpperCase() + text.slice(1);
}

// Same rules as server/routes/orders.js. The server has the final say at checkout.
export const FREE_SHIPPING_OVER = 100;
export const MAX_QTY = 10;
const FLAT_SHIPPING = 5;
export const shippingFor = (subtotal) => (subtotal === 0 || subtotal >= FREE_SHIPPING_OVER ? 0 : FLAT_SHIPPING);
