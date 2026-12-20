import { useEffect, useState } from 'react';
import { useLocation } from 'react-router';
import EmptyState from '../components/EmptyState.jsx';
import ProductCard from '../components/ProductCard.jsx';
import { api } from '../lib/api.js';
import { prettyCategory } from '../lib/format.js';

const NO_FILTERS = { search: '', category: '', sort: 'featured' };

// Turns the filters into "search=watch&sort=rating", leaving out the empty ones.
function toQuery(filters) {
  const query = new URLSearchParams();
  for (const [name, value] of Object.entries(filters)) {
    if (value !== NO_FILTERS[name]) query.set(name, value);
  }
  return query.toString();
}

export default function Shop() {
  const location = useLocation();
  const [filters, setFilters] = useState(() => ({ ...NO_FILTERS, ...Object.fromEntries(new URLSearchParams(location.search)) }));
  const [text, setText] = useState(filters.search); // what is in the search box right now
  const [categories, setCategories] = useState([]);
  const [products, setProducts] = useState(null); // null until the first load finishes
  const [error, setError] = useState('');
  const [attempt, setAttempt] = useState(0);

  const query = toQuery(filters);
  const change = (next) => setFilters((prev) => ({ ...prev, ...next }));

  useEffect(() => {
    const controller = new AbortController();
    api('/products/categories', { signal: controller.signal })
      .then(setCategories)
      .catch(() => {}); // the shop still works without the category buttons
    return () => controller.abort();
  }, [attempt]);

  // Search once typing pauses, instead of on every key press
  useEffect(() => {
    const timer = setTimeout(() => setFilters((prev) => ({ ...prev, search: text.trim() })), 300);
    return () => clearTimeout(timer);
  }, [text]);

  // Load products when a filter changes, and keep the filters in the address so it can be shared
  useEffect(() => {
    window.history.replaceState(window.history.state, '', query ? `/?${query}` : '/');

    const controller = new AbortController();
    api(`/products?${query}`, { signal: controller.signal })
      .then((data) => {
        setProducts(data);
        setError('');
      })
      .catch((err) => {
        if (err.name !== 'AbortError') setError(err.message);
      });
    return () => controller.abort(); // ignore a slow answer once the filters have changed
  }, [query, attempt]);

  function clearFilters() {
    setText('');
    setFilters(NO_FILTERS);
  }

  return (
    <>
      <title>Parcel | Shop</title>
      <section className="pt-10 pb-5">
        <h1>Everyday goods, delivered</h1>
        <p className="mt-2 max-w-[52ch] text-muted">Phones, watches, furniture, kitchen and beauty picks. Free shipping on orders over $100.</p>
      </section>

      <div className="flex flex-wrap items-center gap-x-4 gap-y-3 border-t border-line py-4">
        <div className="flex-[1_1_260px]">
          <label className="sr-only" htmlFor="search">Search products</label>
          <input className="input" type="text" id="search" placeholder="Search by name or brand" autoComplete="off" value={text} onChange={(e) => setText(e.target.value)} />
        </div>
        <div className="flex-[0_0_210px] max-sm:flex-[1_1_100%]">
          <label className="sr-only" htmlFor="sort">Sort products</label>
          <select className="input" id="sort" value={filters.sort} onChange={(e) => change({ sort: e.target.value })}>
            <option value="featured">Sort: Featured</option>
            <option value="price_asc">Price: low to high</option>
            <option value="price_desc">Price: high to low</option>
            <option value="rating">Top rated</option>
          </select>
        </div>
      </div>

      <div className="flex gap-2 overflow-x-auto pb-4 [scrollbar-width:thin]" role="group" aria-label="Filter by category">
        {['', ...categories].map((c) => (
          <button
            key={c}
            type="button"
            aria-pressed={c === filters.category}
            onClick={() => change({ category: c })}
            className="shrink-0 cursor-pointer rounded-full border border-line bg-surface px-3.5 py-1.5 text-[0.92rem] text-ink hover:border-teal aria-pressed:border-teal aria-pressed:bg-teal aria-pressed:text-white"
          >
            {c ? prettyCategory(c) : 'All'}
          </button>
        ))}
      </div>

      <p className="mb-4 min-h-[1.4em] text-[0.92rem] text-muted" aria-live="polite">
        {!error && products?.length > 0 && `${products.length} ${products.length === 1 ? 'product' : 'products'}`}
      </p>

      {error ? (
        <EmptyState title="Products could not be loaded" text={error}>
          <button className="btn" type="button" onClick={() => setAttempt(attempt + 1)}>Try again</button>
        </EmptyState>
      ) : products?.length === 0 ? (
        <EmptyState title="No products found" text="Try a different search word, or clear the filters to see everything.">
          <button className="btn" type="button" onClick={clearFilters}>Clear filters</button>
        </EmptyState>
      ) : (
        <div className="grid grid-cols-[repeat(auto-fill,minmax(220px,1fr))] gap-5 max-sm:grid-cols-2 max-sm:gap-3">
          {products
            ? products.map((p) => <ProductCard key={p._id} product={p} />)
            : [1, 2, 3, 4].map((n) => <div key={n} className="skeleton h-[330px]" />)}
        </div>
      )}
    </>
  );
}
