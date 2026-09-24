/* Product details page. */
(async () => {
  const root = document.getElementById('product-root');
  const id = new URLSearchParams(location.search).get('id');

  function notFound(message) {
    root.innerHTML = `
      <div class="empty" style="margin-top:2rem">
        <h2>Product not found</h2>
        <p>${esc(message)}</p>
        <a class="btn" href="/">Back to shop</a>
      </div>`;
  }

  if (!id) return notFound('This link is missing a product.');

  let p;
  try {
    p = await api('/products/' + encodeURIComponent(id));
  } catch (err) {
    return notFound(err.message);
  }

  document.title = `Parcel | ${p.name}`;
  const maxQty = Math.min(p.stock, 10);
  let qty = 1;

  const stockHtml =
    p.stock === 0
      ? '<span class="stock-out">Out of stock</span>'
      : p.stock <= 5
      ? `<span class="stock-low">Only ${p.stock} left</span>`
      : '<span class="stock-ok">In stock</span>';

  root.innerHTML = `
    <nav class="crumbs" aria-label="Breadcrumb">
      <a href="/">Shop</a> / <a href="/?category=${encodeURIComponent(p.category)}">${esc(prettyCategory(p.category))}</a>
    </nav>
    <div class="detail">
      <div class="detail-media"><img src="${esc(p.image)}" alt="${esc(p.name)}"></div>
      <div class="detail-info">
        <div>
          <h1>${esc(p.name)}</h1>
          ${p.brand ? `<p class="muted" style="margin-top:.35rem">by ${esc(p.brand)}</p>` : ''}
        </div>
        <span class="rating" aria-label="Rated ${esc(p.rating)} out of 5">${stars(p.rating)}</span>
        <div class="price">${money(p.price)}</div>
        <p style="max-width:60ch">${esc(p.description)}</p>
        <div>${stockHtml}</div>
        <div class="buy-row">
          <div class="qty" role="group" aria-label="Quantity">
            <button type="button" id="minus" aria-label="Decrease quantity" disabled>&minus;</button>
            <output id="qty" aria-live="polite">1</output>
            <button type="button" id="plus" aria-label="Increase quantity" ${maxQty <= 1 ? 'disabled' : ''}>+</button>
          </div>
          <button class="btn" type="button" id="add" ${p.stock === 0 ? 'disabled' : ''}>${p.stock === 0 ? 'Sold out' : 'Add to cart'}</button>
        </div>
        <p class="muted" style="font-size:.9rem">Free shipping on orders over ${money(FREE_SHIPPING_OVER)}.</p>
      </div>
    </div>`;

  const qtyEl = document.getElementById('qty');
  const minus = document.getElementById('minus');
  const plus = document.getElementById('plus');

  function setQty(n) {
    qty = n;
    qtyEl.textContent = n;
    minus.disabled = n <= 1;
    plus.disabled = n >= maxQty;
  }
  minus.addEventListener('click', () => setQty(qty - 1));
  plus.addEventListener('click', () => setQty(qty + 1));
  document.getElementById('add').addEventListener('click', () => {
    cart.add(p, qty);
    toast(`${qty} × ${p.name} added to cart`);
  });
})();
