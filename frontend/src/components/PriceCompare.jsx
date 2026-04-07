import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { useApp } from '../context/AppContext.jsx';

// ─── Platform config ───────────────────────────────────────────────────────────
const PLATFORMS = [
  { key: 'zepto',     label: 'Zepto',     color: '#8B5CF6', bg: '#F3F0FF', emoji: '⚡' },
  { key: 'bigbasket', label: 'BigBasket', color: '#16A34A', bg: '#F0FDF4', emoji: '🛒' },
  { key: 'instamart', label: 'Instamart', color: '#F97316', bg: '#FFF7ED', emoji: '🟠' },
];

const CATEGORIES = [
  'All','Dairy','Bakery','Grains','Vegetables',
  'Oils','Instant','Snacks','Essentials','Meat','Beverages',
];

const CAT_COLORS = {
  Dairy:'#60A5FA', Bakery:'#F59E0B', Grains:'#D97706', Vegetables:'#34D399',
  Oils:'#FBBF24',  Instant:'#F87171', Snacks:'#A78BFA', Essentials:'#64748B',
  Meat:'#F43F5E',  Beverages:'#06B6D4',
};

// ─── Helpers ──────────────────────────────────────────────────────────────────
const cheapestFor = (prices) =>
  PLATFORMS.map(p => p.key).reduce((a, b) => prices[a] <= prices[b] ? a : b);

const fmt = (n) => `₹${n.toLocaleString('en-IN', { minimumFractionDigits: 0 })}`;

// ── ExternalLinkIcon — tiny SVG, no library needed ───────────────────────────
function ExternalLinkIcon({ size = 11 }) {
  return (
    <svg
      className="pc-ext-icon"
      width={size} height={size}
      viewBox="0 0 12 12"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <path
        d="M5 2H2a1 1 0 0 0-1 1v7a1 1 0 0 0 1 1h7a1 1 0 0 0 1-1V7"
        stroke="currentColor" strokeWidth="1.4" strokeLinecap="round"
      />
      <path d="M7.5 1H11v3.5" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round"/>
      <line x1="11" y1="1" x2="5.5" y2="6.5" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round"/>
    </svg>
  );
}

// ── PriceLink — clickable if url present, plain text if not ──────────────────
// e.stopPropagation() ensures the row's "add to cart" is never triggered.
function PriceLink({ price, url, isBest, platformColor, children }) {
  const hasLink = url && url.trim().length > 0;

  if (!hasLink) {
    return (
      <span className={`pc-price-display ${isBest ? 'pc-price-display--best' : ''}`}
            style={ isBest ? { color: platformColor } : undefined }>
        {fmt(price)}
        {children}
      </span>
    );
  }

  return (
    <a
      href={url}
      target="_blank"
      rel="noopener noreferrer"
      className={`pc-price-link ${isBest ? 'pc-price-link--best' : ''}`}
      style={{ '--p-color': platformColor }}
      onClick={(e) => e.stopPropagation()}
      title={`View on ${url.includes('zeptonow') ? 'Zepto' : url.includes('bigbasket') ? 'BigBasket' : 'Instamart'}`}
    >
      {fmt(price)}
      <ExternalLinkIcon />
      {children}
    </a>
  );
}

// ─── TotalCard ────────────────────────────────────────────────────────────────
function TotalCard({ platform, total, isCheapest, cartEmpty }) {
  return (
    <div
      className={`pc-total-card ${isCheapest && !cartEmpty ? 'pc-total-card--best' : ''}`}
      style={{ '--p-color': platform.color, '--p-bg': platform.bg }}
    >
      {isCheapest && !cartEmpty && <div className="pc-best-badge">✦ Best Value</div>}
      <div className="pc-total-platform-emoji">{platform.emoji}</div>
      <div className="pc-total-platform-name">{platform.label}</div>
      <div className="pc-total-amount" style={{ color: isCheapest && !cartEmpty ? platform.color : 'var(--text-primary)' }}>
        {cartEmpty ? '—' : fmt(total)}
      </div>
      <div className="pc-total-label">cart total</div>
      {!cartEmpty && (
        <div className="pc-total-bar">
          <div className="pc-total-bar-fill"
               style={{ width: '100%', background: platform.color, opacity: isCheapest ? 1 : 0.35 }} />
        </div>
      )}
    </div>
  );
}

// ─── CartRow ──────────────────────────────────────────────────────────────────
function CartRow({ item, onIncrement, onDecrement, onRemove }) {
  const cheapest = cheapestFor(item.prices);
  return (
    <div className="pc-cart-row">
      <div className="pc-cart-row-left">
        <div className="pc-cart-row-name">{item.name}</div>
        <div className="pc-cart-row-unit">{item.unit} · {item.category}</div>
      </div>

      <div className="pc-cart-row-prices">
        {PLATFORMS.map(p => (
          <div
            key={p.key}
            className={`pc-cart-price-cell ${cheapest === p.key ? 'pc-cart-price-cell--best' : ''}`}
            style={{ '--p-color': p.color }}
          >
            <span className="pc-cart-price-platform">{p.label}</span>
            {/* Unit price as clickable link; subtotal shown separately below */}
            <PriceLink
              price={item.prices[p.key]}
              url={item.links?.[p.key]}
              isBest={cheapest === p.key}
              platformColor={p.color}
            />
            {item.qty > 1 && (
              <span className="pc-cart-subtotal">
                {fmt(item.prices[p.key] * item.qty)} total
              </span>
            )}
            {cheapest === p.key && <span className="pc-cart-best-dot" style={{ background: p.color }} />}
          </div>
        ))}
      </div>

      <div className="pc-cart-row-right">
        <div className="pc-qty-ctrl">
          <button className="pc-qty-btn" onClick={() => onDecrement(item._id)}>−</button>
          <span className="pc-qty-val">{item.qty}</span>
          <button className="pc-qty-btn" onClick={() => onIncrement(item._id)}>+</button>
        </div>
        <button className="pc-remove-btn" onClick={() => onRemove(item._id)} title="Remove">✕</button>
      </div>
    </div>
  );
}

// ─── ProductRow ───────────────────────────────────────────────────────────────
function ProductRow({ product, inCart, onAdd }) {

  return (
    <tr className={`pc-product-row ${inCart ? 'pc-product-row--incart' : ''}`}>

      {/* Name */}
      <td className="pc-td-name">
        <span className="pc-product-name">{product.name}</span>
        {inCart && <span className="pc-incart-tag">✓ In cart</span>}
      </td>

      {/* Unit */}
      <td className="pc-td-unit">{product.unit}</td>

      {/* Category */}
      <td className="pc-td-cat">
        <span className="pc-cat-chip"
              style={{ background: CAT_COLORS[product.category] + '22', color: CAT_COLORS[product.category] }}>
          {product.category}
        </span>
      </td>

      {/* Add to cart */}
      <td className="pc-td-add">
        <button
          className={`pc-add-btn ${inCart ? 'pc-add-btn--added' : ''}`}
          onClick={() => onAdd(product)}
        >
          {inCart ? '+ More' : '+ Add'}
        </button>
      </td>
    </tr>
  );
}

// ─── Main Component ────────────────────────────────────────────────────────────
export default function PriceCompare() {
  const { token } = useApp();

  // ── Data state ────────────────────────────────────────────────────────────
  const [products,    setProducts]    = useState([]);
  const [loading,     setLoading]     = useState(true);
  const [seedLoading, setSeedLoading] = useState(false);
  const [error,       setError]       = useState('');
  const [seeded,      setSeeded]      = useState(false);

  // ── Filter state ──────────────────────────────────────────────────────────
  const [search,   setSearch]   = useState('');
  const [category, setCategory] = useState('All');
  const [sortBy,   setSortBy]   = useState('name');
  const [sortDir,  setSortDir]  = useState(1);      // 1 = asc, -1 = desc

  // ── Cart: [{ ...product, qty }] ───────────────────────────────────────────
  const [cart, setCart] = useState([]);

  // ── Fetch products ────────────────────────────────────────────────────────
  const fetchProducts = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const params = new URLSearchParams();
      if (category !== 'All') params.set('category', category);
      if (search.trim())      params.set('search', search.trim());
      const res  = await fetch(`/api/products?${params.toString()}`);
      if (!res.ok) throw new Error('Failed to load products');
      const data = await res.json();
      setProducts(data);
      if (data.length === 0 && !seeded) setError('no-products');
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }, [category, search, seeded]);

  useEffect(() => { fetchProducts(); }, [fetchProducts]);

  // ── Seed ──────────────────────────────────────────────────────────────────
  const handleSeed = async (force = false) => {
    setSeedLoading(true);
    try {
      const url = '/api/products/seed' + (force ? '?force=true' : '');
      const res  = await fetch(url, {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message);
      setSeeded(true);
      fetchProducts();
    } catch (e) {
      alert('Seed failed: ' + e.message);
    } finally {
      setSeedLoading(false);
    }
  };

  // ── Sort (client-side on fetched page) ────────────────────────────────────
  const sortedProducts = useMemo(() => {
    return [...products].sort((a, b) => {
      if (sortBy === 'name') return sortDir * a.name.localeCompare(b.name);
      return sortDir * (a.prices[sortBy] - b.prices[sortBy]);
    });
  }, [products, sortBy, sortDir]);

  const handleSort = (col) => {
    if (sortBy === col) setSortDir(d => -d);
    else { setSortBy(col); setSortDir(1); }
  };

  const sortIcon = (col) => sortBy === col ? (sortDir === 1 ? ' ↑' : ' ↓') : '';

  // ── Cart operations ───────────────────────────────────────────────────────
  const addToCart    = (p)  => setCart(prev => {
    const ex = prev.find(c => c._id === p._id);
    return ex ? prev.map(c => c._id === p._id ? { ...c, qty: c.qty + 1 } : c)
              : [...prev, { ...p, qty: 1 }];
  });
  const incrementQty = (id) => setCart(prev => prev.map(c => c._id === id ? { ...c, qty: c.qty + 1 } : c));
  const decrementQty = (id) => setCart(prev => {
    const item = prev.find(c => c._id === id);
    return item.qty <= 1 ? prev.filter(c => c._id !== id)
                         : prev.map(c => c._id === id ? { ...c, qty: c.qty - 1 } : c);
  });
  const removeFromCart = (id) => setCart(prev => prev.filter(c => c._id !== id));
  const clearCart      = ()   => setCart([]);

  // ── Platform totals ───────────────────────────────────────────────────────
  const totals = useMemo(() => {
    const r = {};
    PLATFORMS.forEach(p => {
      r[p.key] = cart.reduce((sum, item) => sum + item.prices[p.key] * item.qty, 0);
    });
    return r;
  }, [cart]);

  const cheapestOverall = useMemo(() => {
    if (cart.length === 0) return null;
    return PLATFORMS.map(p => p.key).reduce((a, b) => totals[a] <= totals[b] ? a : b);
  }, [totals, cart]);

  const cartSavings = useMemo(() => {
    if (cart.length === 0) return 0;
    return Math.max(...PLATFORMS.map(p => totals[p.key]))
         - Math.min(...PLATFORMS.map(p => totals[p.key]));
  }, [totals, cart]);

  const cartItemIds = useMemo(() => new Set(cart.map(c => c._id)), [cart]);
  const totalItems  = cart.reduce((s, c) => s + c.qty, 0);

  // ── Render ────────────────────────────────────────────────────────────────
  return (
    <div className="pc-wrap">

      {/* ── Header ── */}
      <div className="pc-header">
        <div className="pc-header-left">
          <h2 className="pc-title">🛍️ Live Shopping Cart</h2>
          <p className="pc-subtitle">
            Add items to your cart and see which platform saves the most in real time.
            <span className="pc-link-hint"> Click any price to open it on that platform.</span>
          </p>
        </div>
        {cart.length > 0 && (
          <div className="pc-header-right">
            <div className="pc-cart-summary-pill">
              <span className="pc-cart-count">{totalItems} item{totalItems !== 1 ? 's' : ''}</span>
              {cheapestOverall && (
                <span className="pc-cart-save-pill"
                      style={{ background: PLATFORMS.find(p => p.key === cheapestOverall).color }}>
                  Save {fmt(cartSavings)} on {PLATFORMS.find(p => p.key === cheapestOverall).label}
                </span>
              )}
            </div>
            <button className="pc-clear-btn" onClick={clearCart}>Clear cart</button>
          </div>
        )}
      </div>

      {/* ── Platform Total Cards ── */}
      <div className="pc-totals-grid">
        {PLATFORMS.map(p => (
          <TotalCard
            key={p.key}
            platform={p}
            total={totals[p.key]}
            isCheapest={cheapestOverall === p.key}
            cartEmpty={cart.length === 0}
          />
        ))}
      </div>

      {/* ── Cart ── */}
      {cart.length > 0 && (
        <div className="pc-cart-section">
          <div className="pc-cart-header">
            <h3 className="pc-cart-title">
              🧺 Current Cart <span className="pc-cart-count-badge">{totalItems}</span>
            </h3>
            {cheapestOverall && cartSavings > 0 && (
              <div className="pc-cart-tip">
                💡 Buy on{' '}
                <strong style={{ color: PLATFORMS.find(p => p.key === cheapestOverall).color }}>
                  {PLATFORMS.find(p => p.key === cheapestOverall).label}
                </strong>
                {' '}to save <strong>{fmt(cartSavings)}</strong>
              </div>
            )}
          </div>

          <div className="pc-cart-table-head">
            <span>Item</span>
            <span className="pc-cart-head-prices">
              {PLATFORMS.map(p => <span key={p.key} style={{ color: p.color }}>{p.label}</span>)}
            </span>
            <span>Qty</span>
          </div>

          <div className="pc-cart-list">
            {cart.map(item => (
              <CartRow
                key={item._id}
                item={item}
                onIncrement={incrementQty}
                onDecrement={decrementQty}
                onRemove={removeFromCart}
              />
            ))}
          </div>

          {/* Cart totals footer */}
          <div className="pc-cart-footer">
            <div className="pc-cart-footer-label">Grand Total</div>
            <div className="pc-cart-footer-totals">
              {PLATFORMS.map(p => (
                <div
                  key={p.key}
                  className={`pc-footer-total ${cheapestOverall === p.key ? 'pc-footer-total--best' : ''}`}
                  style={{ '--p-color': p.color }}
                >
                  <span className="pc-footer-platform">{p.label}</span>
                  <span className="pc-footer-amt">{fmt(totals[p.key])}</span>
                  {cheapestOverall === p.key && <span className="pc-footer-crown">👑</span>}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ── Catalogue ── */}
      <div className="pc-catalogue">
        <div className="pc-catalogue-header">
          <div>
            <h3 className="pc-catalogue-title">📦 Product Catalogue</h3>
            <p className="pc-catalogue-sub">
              Prices are clickable — they open the product page directly on that platform.
            </p>
          </div>
          <div className="pc-catalogue-actions">
            {token && (
              <button className="pc-seed-btn pc-seed-btn--force"
                      onClick={() => handleSeed(true)} disabled={seedLoading}
                      title="Re-seed all products (adds links to existing records)">
                {seedLoading ? 'Reloading…' : '🔄 Re-seed with Links'}
              </button>
            )}
            {error === 'no-products' && (
              <button className="pc-seed-btn" onClick={() => handleSeed(false)} disabled={seedLoading}>
                {seedLoading ? 'Loading…' : '⚡ Load Sample Products'}
              </button>
            )}
          </div>
        </div>

        {/* Filters */}
        <div className="pc-filters">
          <div className="pc-search-wrap">
            <span className="pc-search-icon">🔍</span>
            <input
              className="pc-search"
              type="text"
              placeholder="Search products…"
              value={search}
              onChange={e => setSearch(e.target.value)}
            />
            {search && (
              <button className="pc-search-clear" onClick={() => setSearch('')}>✕</button>
            )}
          </div>
          <div className="pc-category-chips">
            {CATEGORIES.map(cat => (
              <button
                key={cat}
                className={`pc-chip ${category === cat ? 'pc-chip--active' : ''}`}
                onClick={() => setCategory(cat)}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {/* Table / states */}
        {loading ? (
          <div className="pc-loading">
            <div className="loading-spinner" />
            <span>Loading products…</span>
          </div>
        ) : error && error !== 'no-products' ? (
          <div className="pc-error">⚠️ {error}</div>
        ) : sortedProducts.length === 0 && error === 'no-products' ? (
          <div className="pc-empty">
            <div className="pc-empty-icon">🛒</div>
            <h4>No products in database yet</h4>
            <p>Click <strong>"Load Sample Products"</strong> above (admin only) to seed the catalogue.</p>
          </div>
        ) : sortedProducts.length === 0 ? (
          <div className="pc-empty">
            <div className="pc-empty-icon">🔍</div>
            <h4>No products match your search</h4>
            <p>Try a different keyword or category.</p>
          </div>
        ) : (
          <div className="pc-table-wrap">
            <table className="pc-table">
              <thead>
                <tr>
                  <th className="pc-th pc-th--sort" onClick={() => handleSort('name')}>
                    Item{sortIcon('name')}
                  </th>
                  <th className="pc-th">Unit</th>
                  <th className="pc-th">Cat.</th>
                  <th className="pc-th">Add</th>
                </tr>
              </thead>
              <tbody>
                {sortedProducts.map(product => (
                  <ProductRow
                    key={product._id}
                    product={product}
                    inCart={cartItemIds.has(product._id)}
                    onAdd={addToCart}
                  />
                ))}
              </tbody>
            </table>
            <p className="pc-disclaimer">
              * Prices are indicative. Click any price to verify on the platform before purchasing.
              {' '}{sortedProducts.length} product{sortedProducts.length !== 1 ? 's' : ''} shown.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
