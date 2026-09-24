/* Cart page: change quantities, remove items, see totals. */
(() => {
  const root = document.getElementById('cart-root');

  function render() {
    const items = cart.read();

    if (items.length === 0) {
      root.innerHTML = `
        <div class="empty">
          <h2>Your cart is empty</h2>
          <p>Add something you like and it will show up here.</p>
          <a class="btn" href="/">Browse products</a>
        </div>`;
      return;
    }

    const subtotal = cart.subtotal();
    const shipping = shippingFor(subtotal);
    const remaining = FREE_SHIPPING_OVER - subtotal;

    const lines = items
      .map((i) => {
        const max = Math.min(i.stock || 10, 10);
        return `
        <div class="cart-line" data-id="${esc(i.productId)}">
          <a class="cart-thumb" href="/product.html?id=${esc(i.productId)}"><img src="${esc(i.image)}" alt=""></a>
          <div>
            <a class="name" href="/product.html?id=${esc(i.productId)}">${esc(i.name)}</a>
            <div class="unit">${money(i.price)} each</div>
            <div class="cart-controls">
              <div class="qty" role="group" aria-label="Quantity for ${esc(i.name)}">
                <button type="button" data-act="dec" aria-label="Decrease quantity" ${i.qty <= 1 ? 'disabled' : ''}>&minus;</button>
                <output>${i.qty}</output>
                <button type="button" data-act="inc" aria-label="Increase quantity" ${i.qty >= max ? 'disabled' : ''}>+</button>
              </div>
              <button class="remove" type="button" data-act="remove">Remove</button>
            </div>
          </div>
          <div class="line-total">${money(i.price * i.qty)}</div>
        </div>`;
      })
      .join('');

    root.innerHTML = `
      <div class="two-col">
        <section class="panel" aria-label="Items in your cart">${lines}</section>
        <aside class="panel summary" aria-label="Order summary">
          <h2>Order summary</h2>
          <div class="sum-row"><span>Subtotal</span><span>${money(subtotal)}</span></div>
          <div class="sum-row"><span>Shipping</span><span>${shipping === 0 ? 'Free' : money(shipping)}</span></div>
          <div class="sum-row total"><span>Total</span><span>${money(subtotal + shipping)}</span></div>
          <p class="sum-note">${remaining > 0 ? `Add ${money(remaining)} more for free shipping.` : 'You get free shipping on this order.'}</p>
          <a class="btn btn-block" href="/checkout.html">Go to checkout</a>
        </aside>
      </div>`;
  }

  root.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-act]');
    if (!btn) return;
    const id = btn.closest('.cart-line').dataset.id;
    const line = cart.read().find((i) => i.productId === id);
    if (!line) return;

    if (btn.dataset.act === 'remove') {
      cart.remove(id);
      toast(`${line.name} removed`);
    } else if (btn.dataset.act === 'inc') {
      cart.setQty(id, Math.min(line.qty + 1, Math.min(line.stock || 10, 10)));
    } else if (btn.dataset.act === 'dec') {
      cart.setQty(id, Math.max(line.qty - 1, 1));
    }
    render();
  });

  render();
})();
