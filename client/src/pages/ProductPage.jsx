import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router';
import EmptyState from '../components/EmptyState.jsx';
import ProductImage from '../components/ProductImage.jsx';
import QtyPicker from '../components/QtyPicker.jsx';
import Rating from '../components/Rating.jsx';
import { maxQty, useCart } from '../context/CartContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import { api } from '../lib/api.js';
import { FREE_SHIPPING_OVER, money, prettyCategory } from '../lib/format.js';

function StockLabel({ stock }) {
  if (stock === 0) return <span className="font-semibold text-red">Out of stock</span>;
  if (stock <= 5) return <span className="font-semibold text-amber">Only {stock} left</span>;
  return <span className="font-semibold text-green">In stock</span>;
}

export default function ProductPage() {
  const { id } = useParams();
  const { add } = useCart();
  const toast = useToast();
  const [product, setProduct] = useState(null);
  const [error, setError] = useState(null);
  const [qty, setQty] = useState(1);

  useEffect(() => {
    const controller = new AbortController();
    api(`/products/${encodeURIComponent(id)}`, { signal: controller.signal })
      .then(setProduct)
      .catch((err) => {
        if (err.name !== 'AbortError') setError(err);
      });
    return () => controller.abort();
  }, [id]);

  if (error) {
    const missing = error.status === 404;
    return (
      <EmptyState
        className="mt-8"
        title={missing ? 'Product not found' : 'Product could not be loaded'}
        text={missing ? 'It may have been removed, or the link is wrong.' : error.message}
      >
        <Link className="btn" to="/">Back to shop</Link>
      </EmptyState>
    );
  }
  if (!product) return <div className="skeleton mt-8 h-[420px]" />;

  const soldOut = product.stock === 0;

  function addToCart() {
    add(product, qty);
    toast(`${qty} × ${product.name} added to cart`);
  }

  return (
    <>
      <title>{`Parcel | ${product.name}`}</title>
      <nav className="pt-6 pb-4 text-[0.92rem]" aria-label="Breadcrumb">
        <Link to="/">Shop</Link> / <Link to={`/?category=${encodeURIComponent(product.category)}`}>{prettyCategory(product.category)}</Link>
      </nav>
      <div className="grid items-start gap-6 md:grid-cols-2 md:gap-10">
        <div className="aspect-square rounded-xl border border-line bg-teal-tint">
          <ProductImage className="size-full object-contain p-6" src={product.image} alt={product.name} />
        </div>
        <div className="flex flex-col gap-4">
          <div>
            <h1>{product.name}</h1>
            {product.brand && <p className="mt-1.5 text-muted">by {product.brand}</p>}
          </div>
          <Rating value={product.rating} />
          <div className="font-display text-[2rem] font-bold">{money(product.price)}</div>
          <p className="max-w-[60ch]">{product.description}</p>
          <div><StockLabel stock={product.stock} /></div>
          <div className="flex flex-wrap items-center gap-3">
            <QtyPicker value={qty} max={maxQty(product.stock)} onChange={setQty} />
            <button className="btn" type="button" disabled={soldOut} onClick={addToCart}>{soldOut ? 'Sold out' : 'Add to cart'}</button>
          </div>
          <p className="text-[0.9rem] text-muted">Free shipping on orders over {money(FREE_SHIPPING_OVER)}.</p>
        </div>
      </div>
    </>
  );
}
