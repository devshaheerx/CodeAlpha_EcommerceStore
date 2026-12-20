import { money, shippingFor } from '../lib/format.js';

export default function Totals({ subtotal }) {
  const shipping = shippingFor(subtotal);
  return (
    <>
      <div className="flex justify-between py-1.5"><span>Subtotal</span><span>{money(subtotal)}</span></div>
      <div className="flex justify-between py-1.5"><span>Shipping</span><span>{shipping === 0 ? 'Free' : money(shipping)}</span></div>
      <div className="mt-2.5 flex justify-between border-t border-line pt-3.5 text-lg font-bold">
        <span>Total</span><span>{money(subtotal + shipping)}</span>
      </div>
    </>
  );
}
