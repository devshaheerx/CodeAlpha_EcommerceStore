/* Order history page. */
(async () => {
  if (!requireLogin()) return;

  const root = document.getElementById('orders-root');
  const placedId = new URLSearchParams(location.search).get('placed');

  const shortId = (id) => id.slice(-8).toUpperCase();
  const dateText = (iso) => new Date(iso).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
  const payText = (m) => (m === 'cod' ? 'Cash on delivery' : 'Card (demo)');

  let orders;
  try {
    orders = await api('/orders/mine', { useAuth: true });
  } catch (err) {
    root.innerHTML = `<div class="empty"><h2>Orders could not be loaded</h2><p>${esc(err.message)}</p><button class="btn" onclick="location.reload()">Try again</button></div>`;
    return;
  }

  const notice = placedId
    ? `<div class="notice" role="status"><strong>Order placed. Thank you!</strong>Your order number is #${esc(shortId(placedId))}. We will start processing it right away.</div>`
    : '';

  if (orders.length === 0) {
    root.innerHTML = `${notice}<div class="empty"><h2>No orders yet</h2><p>When you place an order, it will show up here.</p><a class="btn" href="/">Start shopping</a></div>`;
    return;
  }

  root.innerHTML =
    notice +
    orders
      .map(
        (o) => `
      <article class="order">
        <div class="order-head">
          <div><span class="k">Order</span><b>#${esc(shortId(o._id))}</b></div>
          <div><span class="k">Placed on</span><b>${esc(dateText(o.createdAt))}</b></div>
          <div><span class="k">Total</span><b>${money(o.totalPrice)}</b></div>
          <div><span class="k">Status</span><span class="pill pill-${esc(o.status)}">${esc(o.status)}</span></div>
        </div>
        <div class="order-body">
          ${o.items
            .map(
              (i) => `
            <div class="order-item">
              <a class="cart-thumb" href="/product.html?id=${esc(i.product)}"><img src="${esc(i.image)}" alt=""></a>
              <div><a class="name" href="/product.html?id=${esc(i.product)}" style="color:inherit">${esc(i.name)}</a><div class="muted" style="font-size:.9rem">${money(i.price)} × ${i.qty}</div></div>
              <div class="line-total">${money(i.price * i.qty)}</div>
            </div>`
            )
            .join('')}
          <div class="ship-to">
            Ships to ${esc(o.shippingAddress.fullName)}, ${esc(o.shippingAddress.address)}, ${esc(o.shippingAddress.city)}${o.shippingAddress.postalCode ? ' ' + esc(o.shippingAddress.postalCode) : ''}.
            Payment: ${esc(payText(o.paymentMethod))}. Shipping: ${o.shippingPrice === 0 ? 'Free' : money(o.shippingPrice)}.
          </div>
        </div>
      </article>`
      )
      .join('');
})();
