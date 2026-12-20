import { Link } from 'react-router';
import EmptyState from '../components/EmptyState.jsx';
import { PageTitle, summaryBox, twoColumns } from '../components/PageLayout.jsx';
import ProductImage from '../components/ProductImage.jsx';
import QtyPicker from '../components/QtyPicker.jsx';
import Totals from '../components/Totals.jsx';
import { maxQty, useCart } from '../context/CartContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import { FREE_SHIPPING_OVER, money } from '../lib/format.js';

export default function Cart() {
  const { items, subtotal, setQty, remove } = useCart();
  const toast = useToast();
  const remaining = FREE_SHIPPING_OVER - subtotal;

  return (
    <>
      <title>Parcel | Cart</title>
      <PageTitle>Your cart</PageTitle>

      {items.length === 0 ? (
        <EmptyState title="Your cart is empty" text="Add something you like and it will show up here.">
          <Link className="btn" to="/">Browse products</Link>
        </EmptyState>
      ) : (
        <div className={twoColumns}>
          <section className="panel" aria-label="Items in your cart">
            {items.map((i) => (
              <div
                key={i.productId}
                className="grid grid-cols-[84px_1fr_auto] items-center gap-4 border-b border-line py-4 first:pt-0 last:border-b-0 last:pb-0 max-sm:grid-cols-[68px_1fr]"
              >
                <Link className="block size-21 rounded-md bg-teal-tint max-sm:size-17" to={`/product/${i.productId}`} aria-label={`View ${i.name}`}>
                  <ProductImage className="size-full object-contain p-1" src={i.image} />
                </Link>
                <div>
                  <Link className="font-semibold text-ink no-underline hover:underline" to={`/product/${i.productId}`}>{i.name}</Link>
                  <div className="text-[0.92rem] text-muted">{money(i.price)} each</div>
                  <div className="mt-2 flex flex-wrap items-center gap-4">
                    <QtyPicker value={i.qty} max={maxQty(i.stock)} onChange={(qty) => setQty(i.productId, qty)} label={`Quantity for ${i.name}`} />
                    <button
                      className="cursor-pointer py-1 text-[0.9rem] text-red hover:underline"
                      type="button"
                      onClick={() => {
                        remove(i.productId);
                        toast(`${i.name} removed`);
                      }}
                    >
                      Remove
                    </button>
                  </div>
                </div>
                <div className="font-display text-lg font-bold max-sm:col-start-2">{money(i.price * i.qty)}</div>
              </div>
            ))}
          </section>

          <aside className={summaryBox} aria-label="Order summary">
            <h2 className="mb-4 text-xl">Order summary</h2>
            <Totals subtotal={subtotal} />
            <p className="mt-2.5 mb-4 text-[0.86rem] text-muted">
              {remaining > 0 ? `Add ${money(remaining)} more for free shipping.` : 'You get free shipping on this order.'}
            </p>
            <Link className="btn w-full" to="/checkout">Go to checkout</Link>
          </aside>
        </div>
      )}
    </>
  );
}
