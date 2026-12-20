import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router';
import EmptyState from '../components/EmptyState.jsx';
import { PageTitle } from '../components/PageLayout.jsx';
import ProductImage from '../components/ProductImage.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { api } from '../lib/api.js';
import { money } from '../lib/format.js';

const shortId = (id) => id.slice(-8).toUpperCase();
const formatDate = (iso) => new Date(iso).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });

const STATUS_STYLE = {
  Processing: 'bg-amber-tint text-amber',
  Shipped: 'bg-teal-tint text-teal-dark',
  Delivered: 'bg-green-tint text-green',
  Cancelled: 'bg-red-tint text-red',
};

function Detail({ label, children }) {
  return (
    <div>
      <span className="block text-[0.82rem] text-muted">{label}</span>
      <b className="block font-semibold">{children}</b>
    </div>
  );
}

function OrderCard({ order }) {
  const ship = order.shippingAddress;
  return (
    <article className="mb-5 overflow-hidden rounded-xl border border-line bg-surface">
      <div className="flex flex-wrap justify-between gap-x-8 gap-y-2 border-b border-line bg-paper px-4.5 py-3.5 text-[0.92rem]">
        <Detail label="Order">#{shortId(order._id)}</Detail>
        <Detail label="Placed on">{formatDate(order.createdAt)}</Detail>
        <Detail label="Total">{money(order.totalPrice)}</Detail>
        <div>
          <span className="block text-[0.82rem] text-muted">Status</span>
          <span className={`inline-block rounded-full px-2.5 py-0.5 text-[0.82rem] font-semibold ${STATUS_STYLE[order.status] ?? ''}`}>{order.status}</span>
        </div>
      </div>
      <div className="px-4.5 py-4">
        {order.items.map((i) => (
          <div key={i.product} className="grid grid-cols-[56px_1fr_auto] items-center gap-3.5 py-1.5">
            <Link className="block size-14 rounded-md bg-teal-tint" to={`/product/${i.product}`} aria-label={`View ${i.name}`}>
              <ProductImage className="size-full object-contain p-1" src={i.image} />
            </Link>
            <div>
              <Link className="font-semibold text-ink no-underline hover:underline" to={`/product/${i.product}`}>{i.name}</Link>
              <div className="text-[0.9rem] text-muted">{money(i.price)} × {i.qty}</div>
            </div>
            <div className="font-display text-lg font-bold">{money(i.price * i.qty)}</div>
          </div>
        ))}
        <div className="mt-3 border-t border-line pt-3 text-[0.92rem] text-muted">
          Ships to {[ship.fullName, ship.address, ship.city].join(', ')} {ship.postalCode}
          <br />
          Payment: {order.paymentMethod === 'cod' ? 'Cash on delivery' : 'Card (demo)'}. Shipping: {order.shippingPrice === 0 ? 'Free' : money(order.shippingPrice)}.
        </div>
      </div>
    </article>
  );
}

export default function Orders() {
  const { token, logout } = useAuth();
  const placedId = useLocation().state?.placedId; // set by the checkout page
  const [orders, setOrders] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    const controller = new AbortController();
    api('/orders/mine', { token, signal: controller.signal })
      .then(setOrders)
      .catch((err) => {
        if (err.name === 'AbortError') return;
        if (err.status === 401) logout(); // the session ended, so RequireLogin sends them to log in
        else setError(err.message);
      });
    return () => controller.abort();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token]);

  return (
    <>
      <title>Parcel | My orders</title>
      <PageTitle>My orders</PageTitle>

      {placedId && (
        <div className="mb-6 rounded-xl border border-[#b6dfc7] bg-green-tint px-4.5 py-4 text-green" role="status">
          <strong className="block">Order placed. Thank you!</strong>
          Your order number is #{shortId(placedId)}. We will start processing it right away.
        </div>
      )}

      {error ? (
        <EmptyState title="Orders could not be loaded" text={error}>
          <button className="btn" type="button" onClick={() => window.location.reload()}>Try again</button>
        </EmptyState>
      ) : !orders ? (
        <div className="skeleton h-[180px]" />
      ) : orders.length === 0 ? (
        <EmptyState title="No orders yet" text="When you place an order, it will show up here.">
          <Link className="btn" to="/">Start shopping</Link>
        </EmptyState>
      ) : (
        orders.map((o) => <OrderCard key={o._id} order={o} />)
      )}
    </>
  );
}
