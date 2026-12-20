import { useState } from 'react';
import { Navigate, useNavigate } from 'react-router';
import Field from '../components/Field.jsx';
import FormError from '../components/FormError.jsx';
import { PageTitle, summaryBox, twoColumns } from '../components/PageLayout.jsx';
import Totals from '../components/Totals.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { useCart } from '../context/CartContext.jsx';
import { api } from '../lib/api.js';
import { money } from '../lib/format.js';

const REQUIRED = { fullName: 'full name', phone: 'phone number', address: 'street address', city: 'city' };

function PaymentOption({ value, title, text, defaultChecked }) {
  return (
    <label className="mb-2.5 flex cursor-pointer items-start gap-3 rounded-md border border-edge bg-surface px-3.5 py-3 has-checked:border-teal has-checked:bg-teal-tint">
      <input className="mt-1.5 accent-teal" type="radio" name="paymentMethod" value={value} defaultChecked={defaultChecked} />
      <div>
        <strong className="block">{title}</strong>
        <span className="text-[0.88rem] text-muted">{text}</span>
      </div>
    </label>
  );
}

export default function Checkout() {
  const { items, subtotal, clear } = useCart();
  const { user, token, logout } = useAuth();
  const navigate = useNavigate();
  const [error, setError] = useState('');
  const [placing, setPlacing] = useState(false);

  // "placing" stays true after a successful order, so emptying the cart doesn't trigger this
  if (items.length === 0 && !placing) return <Navigate to="/cart" replace />;

  async function handleSubmit(e) {
    e.preventDefault();
    const { paymentMethod, ...shippingAddress } = Object.fromEntries(new FormData(e.target));
    const missing = Object.keys(REQUIRED).find((name) => !shippingAddress[name].trim());
    if (missing) {
      setError(`Enter your ${REQUIRED[missing]}.`);
      e.target.elements[missing].focus();
      return;
    }

    setError('');
    setPlacing(true);
    try {
      // Only ids and quantities are sent. The server looks up the real prices.
      const order = await api('/orders', {
        method: 'POST',
        token,
        body: { items: items.map(({ productId, qty }) => ({ productId, qty })), shippingAddress, paymentMethod },
      });
      navigate('/orders', { replace: true, state: { placedId: order._id } });
      clear();
    } catch (err) {
      if (err.status === 401) logout(); // the session ended, so RequireLogin sends them to log in
      setError(err.message);
      setPlacing(false);
    }
  }

  return (
    <>
      <title>Parcel | Checkout</title>
      <PageTitle>Checkout</PageTitle>
      <div className={twoColumns}>
        <form className="panel" noValidate onSubmit={handleSubmit}>
          <h2 className="mb-4">Delivery details</h2>
          <FormError message={error} />

          <Field id="fullName" label="Full name" autoComplete="name" defaultValue={user.name} required />
          <Field id="phone" label="Phone number" type="tel" autoComplete="tel" required />
          <Field id="address" label="Street address" autoComplete="street-address" required />
          <div className="grid gap-x-4 sm:grid-cols-2">
            <Field id="city" label="City" autoComplete="address-level2" required />
            <Field id="postalCode" label="Postal code (optional)" autoComplete="postal-code" />
          </div>

          <h2 className="mt-6 mb-4">Payment</h2>
          <PaymentOption value="cod" title="Cash on delivery" text="Pay when your order arrives." defaultChecked />
          <PaymentOption value="card" title="Card (demo)" text="Demo only. No card details are collected or charged." />

          <button className="btn mt-4 w-full" type="submit" disabled={placing}>
            {placing ? 'Placing order…' : 'Place order'}
          </button>
        </form>

        <aside className={summaryBox} aria-label="Order summary">
          <h2 className="mb-4 text-xl">Order summary</h2>
          {items.map((i) => (
            <div key={i.productId} className="flex justify-between gap-4 py-1 text-[0.92rem]">
              <span className="text-muted">{i.name} × {i.qty}</span>
              <span>{money(i.price * i.qty)}</span>
            </div>
          ))}
          <div className="mt-2.5"><Totals subtotal={subtotal} /></div>
          <p className="mt-2.5 text-[0.86rem] text-muted">Final prices are confirmed by the store when you place the order.</p>
        </aside>
      </div>
    </>
  );
}
