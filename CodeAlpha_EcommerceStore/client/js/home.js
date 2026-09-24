/* Shop page: search, category filter, sort, product grid. */
(() => {
  const grid = document.getElementById('grid');
  const chipsEl = document.getElementById('chips');
  const searchEl = document.getElementById('search');
  const sortEl = document.getElementById('sort');
  const countEl = document.getElementById('result-count');

  const params = new URLSearchParams(location.search);
  const state = {
    search: params.get('search') || '',
    category: params.get('category') || '',
    sort: params.get('sort') || 'featured',
  };
  let products = [];
  let requestId = 0; // ignore slow responses that arrive after a newer request

  searchEl.value = state.search;
  sortEl.value = state.sort;

  function syncUrl() {
    const p = new URLSearchParams();
    if (state.search) p.set('search', state.search);
    if (state.category) p.set('category', state.category);
    if (state.sort !== 'featured') p.set('sort', state.sort);
    const qs = p.toString();
    history.replaceState(null, '', qs ? '?' + qs : location.pathname);
  }

  function cardHtml(p) {
    const out = p.stock === 0;
    const tag = out
      ? '<span class="tag tag-out">Out of stock</span>'
      : p.stock <= 5
      ? `<span class="tag tag-low">Only ${p.stock} left</span>`
      : '';
    return `
      <article class="card">
        <a class="card-media" href="/product.html?id=${esc(p._id)}" aria-label="View ${esc(p.name)}">
          <img src="${esc(p.image)}" alt="${esc(p.name)}" loading="lazy">${tag}
        </a>
        <div class="card-body">
          <span class="card-cat">${esc(prettyCategory(p.category))}${p.brand ? ' by ' + esc(p.brand) : ''}</span>
          <h3 class="card-title"><a href="/product.html?id=${esc(p._id)}">${esc(p.name)}</a></h3>
          <span class="rating" aria-label="Rated ${esc(p.rating)} out of 5">${stars(p.rating)}</span>
          <div class="card-foot">
            <span class="price">${money(p.price)}</span>
            <button class="btn btn-small" type="button" data-add="${esc(p._id)}" ${out ? 'disabled' : ''}>${out ? 'Sold out' : 'Add to cart'}</button>
          </div>
        </div>
      </article>`;
  }

  function renderProducts() {
    if (products.length === 0) {
      countEl.textContent = '';
      grid.innerHTML = `
        <div class="empty" style="grid-column:1/-1">
          <h2>No products found</h2>
          <p>Try a different search word, or clear the filters to see everything.</p>
          <button class="btn" type="button" id="clear-filters">Clear filters</button>
        </div>`;
      return;
    }
    countEl.textContent = `${products.length} product${products.length === 1 ? '' : 's'}`;
    grid.innerHTML = products.map(cardHtml).join('');
  }

  async function loadProducts() {
    const id = ++requestId;
    const q = new URLSearchParams();
    if (state.search) q.set('search', state.search);
    if (state.category) q.set('category', state.category);
    q.set('sort', state.sort);

    try {
      const data = await api('/products?' + q.toString());
      if (id !== requestId) return;
      products = data;
      renderProducts();
    } catch (err) {
      if (id !== requestId) return;
      countEl.textContent = '';
      grid.innerHTML = `<div class="empty" style="grid-column:1/-1"><h2>Products could not be loaded</h2><p>${esc(err.message)}</p><button class="btn" type="button" id="retry">Try again</button></div>`;
    }
  }

  function renderChips(categories) {
    const all = [''].concat(categories);
    chipsEl.innerHTML = all
      .map((c) => `<button class="chip" type="button" data-cat="${esc(c)}" aria-pressed="${c === state.category}">${c ? esc(prettyCategory(c)) : 'All'}</button>`)
      .join('');
  }

  async function init() {
    grid.innerHTML = '<div class="skeleton"></div>'.repeat(4);
    try {
      renderChips(await api('/products/categories'));
    } catch {
      renderChips([]);
    }
    loadProducts();
  }

  /* ---------- Events ---------- */
  let timer;
  searchEl.addEventListener('input', () => {
    clearTimeout(timer);
    timer = setTimeout(() => {
      state.search = searchEl.value.trim();
      syncUrl();
      loadProducts();
    }, 300);
  });

  sortEl.addEventListener('change', () => {
    state.sort = sortEl.value;
    syncUrl();
    loadProducts();
  });

  chipsEl.addEventListener('click', (e) => {
    const chip = e.target.closest('.chip');
    if (!chip) return;
    state.category = chip.dataset.cat;
    chipsEl.querySelectorAll('.chip').forEach((c) => c.setAttribute('aria-pressed', String(c === chip)));
    syncUrl();
    loadProducts();
  });

  grid.addEventListener('click', (e) => {
    const add = e.target.closest('[data-add]');
    if (add) {
      const product = products.find((p) => p._id === add.dataset.add);
      if (product) {
        cart.add(product, 1);
        toast(`${product.name} added to cart`);
      }
      return;
    }
    if (e.target.id === 'clear-filters') {
      state.search = '';
      state.category = '';
      searchEl.value = '';
      chipsEl.querySelectorAll('.chip').forEach((c) => c.setAttribute('aria-pressed', String(c.dataset.cat === '')));
      syncUrl();
      loadProducts();
    }
    if (e.target.id === 'retry') loadProducts();
  });

  init();
})();
