/* Shared helpers used by every page: API calls, login state, cart, header/footer, toasts. */

/* ---------- Formatting ---------- */
const money = (n) => new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(n);

// Escape text before putting it into innerHTML so data can never inject markup.
const esc = (v) =>
  String(v ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

const prettyCategory = (slug) => {
  const s = String(slug || '').replace(/-/g, ' ');
  return s.charAt(0).toUpperCase() + s.slice(1);
};

const stars = (rating) => `★ ${Number(rating || 0).toFixed(1)}`;

// Same rules as the server (server/routes/orders.js). The server is the source of truth at checkout.
const FREE_SHIPPING_OVER = 100;
const FLAT_SHIPPING = 5;

/* ---------- Auth state ---------- */
const auth = {
  get token() { return localStorage.getItem('token'); },
  get user() {
    try { return JSON.parse(localStorage.getItem('user')); } catch { return null; }
  },
  save({ token, user }) {
    localStorage.setItem('token', token);
    localStorage.setItem('user', JSON.stringify(user));
  },
  clear() {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
  },
};

// Only allow redirects to pages on this site (prevents open-redirect links).
const safeNext = (value, fallback = '/') => (value && value.startsWith('/') && !value.startsWith('//') ? value : fallback);

function requireLogin() {
  if (auth.token) return true;
  const here = location.pathname + location.search;
  location.replace('/login.html?next=' + encodeURIComponent(here));
  return false;
}

/* ---------- API ---------- */
async function api(path, { method = 'GET', body, useAuth = false } = {}) {
  const headers = { 'Content-Type': 'application/json' };
  if (useAuth && auth.token) headers.Authorization = 'Bearer ' + auth.token;

  let res;
  try {
    res = await fetch('/api' + path, { method, headers, body: body ? JSON.stringify(body) : undefined });
  } catch {
    throw new Error('Cannot reach the server. Check your connection and try again');
  }
  const data = await res.json().catch(() => ({}));

  if (!res.ok) {
    if (res.status === 401 && useAuth) {
      auth.clear();
      location.replace('/login.html?next=' + encodeURIComponent(location.pathname + location.search));
    }
    throw new Error(data.message || 'Something went wrong');
  }
  return data;
}

/* ---------- Cart (kept in localStorage; validated again by the server at checkout) ---------- */
const cart = {
  read() {
    try { return JSON.parse(localStorage.getItem('cart')) || []; } catch { return []; }
  },
  write(items) {
    localStorage.setItem('cart', JSON.stringify(items));
    window.dispatchEvent(new Event('cart:change'));
  },
  add(product, qty = 1) {
    const items = this.read();
    const line = items.find((i) => i.productId === product._id);
    const max = Math.min(product.stock, 10);
    if (line) line.qty = Math.min(line.qty + qty, max);
    else items.push({ productId: product._id, name: product.name, price: product.price, image: product.image, stock: product.stock, qty: Math.min(qty, max) });
    this.write(items);
  },
  setQty(productId, qty) {
    const items = this.read().map((i) => (i.productId === productId ? { ...i, qty } : i));
    this.write(items);
  },
  remove(productId) {
    this.write(this.read().filter((i) => i.productId !== productId));
  },
  clear() { this.write([]); },
  count() { return this.read().reduce((n, i) => n + i.qty, 0); },
  subtotal() { return this.read().reduce((sum, i) => sum + i.price * i.qty, 0); },
};

function shippingFor(subtotal) {
  return subtotal === 0 || subtotal >= FREE_SHIPPING_OVER ? 0 : FLAT_SHIPPING;
}

/* ---------- Toasts ---------- */
function toast(message, type = 'info') {
  let stack = document.querySelector('.toast-stack');
  if (!stack) {
    stack = document.createElement('div');
    stack.className = 'toast-stack';
    stack.setAttribute('role', 'status');
    stack.setAttribute('aria-live', 'polite');
    document.body.appendChild(stack);
  }
  const el = document.createElement('div');
  el.className = 'toast' + (type === 'error' ? ' error' : '');
  el.textContent = message;
  stack.appendChild(el);
  setTimeout(() => el.remove(), 3200);
}

/* ---------- Header & footer ---------- */
function renderChrome() {
  const page = document.body.dataset.page;
  const user = auth.user;
  const current = (name) => (page === name ? ' aria-current="page"' : '');

  const header = document.getElementById('site-header');
  if (header) {
    header.className = 'site-header';
    header.innerHTML = `
      <div class="wrap bar">
        <a class="brand" href="/">Parcel</a>
        <nav class="nav" aria-label="Main">
          <a href="/"${current('shop')}>Shop</a>
          ${user ? `<a href="/orders.html"${current('orders')}>My orders</a>` : ''}
          <a href="/cart.html"${current('cart')}>Cart <span class="badge" id="cart-count" hidden>0</span></a>
          ${
            user
              ? `<span class="who">Hi, ${esc(user.name.split(' ')[0])}</span><button class="linklike" id="logout-btn" type="button">Log out</button>`
              : `<a href="/login.html"${current('login')}>Log in</a><a href="/register.html"${current('register')}>Create account</a>`
          }
        </nav>
      </div>`;
    const logout = document.getElementById('logout-btn');
    if (logout) logout.addEventListener('click', () => { auth.clear(); location.href = '/'; });
  }

  const footer = document.getElementById('site-footer');
  if (footer) {
    footer.className = 'site-footer';
    footer.innerHTML = `<div class="wrap">Parcel is a demo store built for the CodeAlpha Full Stack Development Internship. No real payments are taken.</div>`;
  }
  updateCartBadge();
}

function updateCartBadge() {
  const badge = document.getElementById('cart-count');
  if (!badge) return;
  const n = cart.count();
  badge.textContent = n;
  badge.hidden = n === 0;
}

window.addEventListener('cart:change', updateCartBadge);
window.addEventListener('storage', updateCartBadge); // cart changed in another tab

// If a product image fails to load, hide it; the tinted background stays as a placeholder.
document.addEventListener('error', (e) => {
  if (e.target && e.target.tagName === 'IMG') e.target.style.visibility = 'hidden';
}, true);

document.addEventListener('DOMContentLoaded', renderChrome);
