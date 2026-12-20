import { createContext, useContext, useEffect, useState } from 'react';
import { MAX_QTY } from '../lib/format.js';
import { readStorage, writeStorage } from '../lib/storage.js';

const CartContext = createContext(null);
export const useCart = () => useContext(CartContext);

export const maxQty = (stock) => Math.min(stock, MAX_QTY);

export function CartProvider({ children }) {
  const [items, setItems] = useState(() => readStorage('cart', []));

  // Keep the cart after a refresh
  useEffect(() => writeStorage('cart', items), [items]);

  // Keep it in step when it changes in another tab
  useEffect(() => {
    const sync = (e) => {
      if (e.key === 'cart') setItems(readStorage('cart', []));
    };
    window.addEventListener('storage', sync);
    return () => window.removeEventListener('storage', sync);
  }, []);

  function add(product, qty = 1) {
    const max = maxQty(product.stock);
    setItems((prev) => {
      if (prev.some((i) => i.productId === product._id)) {
        return prev.map((i) => (i.productId === product._id ? { ...i, qty: Math.min(i.qty + qty, max) } : i));
      }
      const { _id, name, price, image, stock } = product;
      return [...prev, { productId: _id, name, price, image, stock, qty: Math.min(qty, max) }];
    });
  }

  const value = {
    items,
    count: items.reduce((n, i) => n + i.qty, 0),
    subtotal: items.reduce((sum, i) => sum + i.price * i.qty, 0),
    add,
    setQty: (id, qty) => setItems((prev) => prev.map((i) => (i.productId === id ? { ...i, qty } : i))),
    remove: (id) => setItems((prev) => prev.filter((i) => i.productId !== id)),
    clear: () => setItems([]),
  };
  return <CartContext value={value}>{children}</CartContext>;
}
