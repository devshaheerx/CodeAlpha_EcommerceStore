import { Link } from 'react-router';
import { useCart } from '../context/CartContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import { money, prettyCategory } from '../lib/format.js';
import ProductImage from './ProductImage.jsx';
import Rating from './Rating.jsx';

const tagStyle = 'absolute top-2.5 left-2.5 rounded-full px-2.5 py-0.5 text-[0.78rem] font-semibold';

export default function ProductCard({ product: p }) {
  const { add } = useCart();
  const toast = useToast();
  const soldOut = p.stock === 0;
  const url = `/product/${p._id}`;

  function addToCart() {
    add(p);
    toast(`${p.name} added to cart`);
  }

  return (
    <article className="flex flex-col overflow-hidden rounded-xl border border-line bg-surface">
      <Link className="relative block aspect-square bg-teal-tint" to={url} aria-label={`View ${p.name}`}>
        <ProductImage className="size-full object-contain p-3" src={p.image} alt={p.name} loading="lazy" />
        {soldOut && <span className={`${tagStyle} bg-red-tint text-red`}>Out of stock</span>}
        {!soldOut && p.stock <= 5 && <span className={`${tagStyle} bg-amber-tint text-amber`}>Only {p.stock} left</span>}
      </Link>
      <div className="flex flex-1 flex-col gap-1.5 px-4 pt-3.5 pb-4">
        <span className="text-[0.82rem] text-muted">{prettyCategory(p.category)}{p.brand && ` by ${p.brand}`}</span>
        <h3 className="text-base">
          <Link className="text-ink no-underline hover:underline" to={url}>{p.name}</Link>
        </h3>
        <Rating value={p.rating} />
        <div className="mt-auto flex items-center justify-between gap-2 pt-2.5 max-sm:flex-col max-sm:items-stretch">
          <span className="font-display text-xl font-bold">{money(p.price)}</span>
          <button className="btn btn-small" type="button" disabled={soldOut} onClick={addToCart}>
            {soldOut ? 'Sold out' : 'Add to cart'}
          </button>
        </div>
      </div>
    </article>
  );
}
