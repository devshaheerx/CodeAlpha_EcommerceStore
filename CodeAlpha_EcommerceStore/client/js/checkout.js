/* Checkout page: collects delivery details and places the order. */
(() => {
  if (!requireLogin()) return;

  const items = cart.read();
  if (items.length === 0) {
    location.replace('/cart.html');
    return;
  }

  const form = document.getElementById('checkout-form');
  const errorBox = document.getElementById('form-error');
  const submitBtn = document.getElementById('place-order');
  const summary = document.getElementById('order-summary');

  form.elements.fullName.value = auth.user ? auth.user.name : '';

  const subtotal = cart.subtotal();
  const shipping = shippingFor(subtotal);
  summary.innerHTML = `
    <h2>Order summary</h2>
    ${items.map((i) => `<div class="mini-item"><span>${esc(i.name)} × ${i.qty}</span><span>${money(i.price * i.qty)}</span></div>`).join('')}
    <div class="sum-row" style="margin-top:.6rem"><span>Subtotal</span><span>${money(subtotal)}</span></div>
    <div class="sum-row"><span>Shipping</span><span>${shipping === 0 ? 'Free' : money(shipping)}</span></div>
    <div class="sum-row total"><span>Total</span><span>${money(subtotal + shipping)}</span></div>
    <p class="sum-note">Final prices are confirmed by the store when you place the order.</p>`;

  function showError(message) {
    errorBox.textContent = message;
    errorBox.hidden = false;
    errorBox.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    errorBox.hidden = true;

    const data = Object.fromEntries(new FormData(form).entries());
    const required = { fullName: 'full name', phone: 'phone number', address: 'street address', city: 'city' };
    for (const [key, label] of Object.entries(required)) {
      if (!String(data[key] || '').trim()) return showError(`Enter your ${label}.`);
    }

    submitBtn.disabled = true;
    submitBtn.textContent = 'Placing order…';
    try {
      const order = await api('/orders', {
        method: 'POST',
        useAuth: true,
        body: {
          items: items.map((i) => ({ productId: i.productId, qty: i.qty })),
          shippingAddress: {
            fullName: data.fullName,
            phone: data.phone,
            address: data.address,
            city: data.city,
            postalCode: data.postalCode,
          },
          paymentMethod: data.paymentMethod,
        },
      });
      cart.clear();
      location.href = '/orders.html?placed=' + encodeURIComponent(order._id);
    } catch (err) {
      showError(err.message);
      submitBtn.disabled = false;
      submitBtn.textContent = 'Place order';
    }
  });
})();
