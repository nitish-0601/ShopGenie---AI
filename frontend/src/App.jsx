import { useState, useRef, useMemo, useEffect } from 'react';
import {
  CATEGORIES,
  INITIAL_PRODUCTS,
  QUICK_PROMPTS,
  INITIAL_AUTOMATIONS,
  AUTOPILOT_MISSIONS,
} from './data/catalog';
import {
  parseNaturalQuery,
  rankProducts,
  analyzeImageFile,
  formatINR,
  getDiscountPct,
  probeBackendHealth,
} from './engine/aiEngine';
import ProductCard from './components/ProductCard';
import ProductModal from './components/ProductModal';
import AutopilotModal from './components/AutopilotModal';
import CompareView from './components/CompareView';
import AutomationHub from './components/AutomationHub';
import CartDrawer from './components/CartDrawer';
import OrdersWalletView from './components/OrdersWalletView';
import ConciergeChat from './components/ConciergeChat';
import {
  IconSearch, IconMic, IconCamera, IconSparkles, IconShoppingBag,
  IconHeart, IconScale, IconZap, IconSun, IconMoon, IconBot,
  IconUser, IconX, IconCheckCircle, IconSliders, IconShield,
  IconTrendingDown, IconArrowRight, IconMenu, IconBell
} from './components/Icons';

const STORAGE_KEY = 'shopgenie_ai_enterprise_v2';

function loadState(key, fallback) {
  try {
    const raw = localStorage.getItem(`${STORAGE_KEY}_${key}`);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

export default function App() {
  // Core Persistent State
  const [theme, setTheme] = useState(() => loadState('theme', 'light'));
  const [products, setProducts] = useState(INITIAL_PRODUCTS);
  const [page, setPage] = useState('discover'); // discover | catalog | compare | automations | deals | orders
  const [mobileMenu, setMobileMenu] = useState(false);

  // Search & Visual AI State
  const [queryInput, setQueryInput] = useState('');
  const [submittedQuery, setSubmittedQuery] = useState('');
  const [activeCat, setActiveCat] = useState('All');
  const [sortBy, setSortBy] = useState('ai_match');
  const [maxPriceFilter, setMaxPriceFilter] = useState(100000);
  const [isListening, setIsListening] = useState(false);
  const [visualScan, setVisualScan] = useState(null);
  const [isScanningImg, setIsScanningImg] = useState(false);
  const fileRef = useRef(null);
  const resultsRef = useRef(null);

  // Commerce State
  const [cart, setCart] = useState(() => loadState('cart', []));
  const [wishlist, setWishlist] = useState(() => loadState('wishlist', [1, 6]));
  const [compareIds, setCompareIds] = useState(() => loadState('compare', [1, 2]));
  const [appliedCoupon, setAppliedCoupon] = useState(null);
  const [user, setUser] = useState(() => loadState('user', null));
  const [walletBalance, setWalletBalance] = useState(() => loadState('wallet', 1250));
  const [orders, setOrders] = useState(() => loadState('orders', []));

  // Automation State
  const [automations, setAutomations] = useState(() => loadState('automations', INITIAL_AUTOMATIONS));
  const [automationLogs, setAutomationLogs] = useState(() => [
    {
      id: 'log-1',
      time: 'Just now',
      level: 'info',
      title: 'Price Telemetry Engine Online',
      detail: 'Monitoring 16 curated SKUs across ShopGenie Direct, Amazon, Flipkart, Croma & Nykaa.',
    },
    {
      id: 'log-2',
      time: '2m ago',
      level: 'success',
      title: 'Deal Verified — Sony WH-1000XM5',
      detail: 'Confirmed 90-day low at ₹24,990 (₹1,500 lower than Amazon India).',
    },
    {
      id: 'log-3',
      time: '5m ago',
      level: 'info',
      title: '3 Autonomous Watchers Armed',
      detail: 'HP 15s price target, JBL PartyBox restock trigger & Sony XM5 tracker active.',
    },
  ]);

  // Modals & UI State
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [cartOpen, setCartOpen] = useState(false);
  const [loginOpen, setLoginOpen] = useState(false);
  const [loginForm, setLoginForm] = useState({ name: '', email: '', phone: '' });
  const [autopilotOpen, setAutopilotOpen] = useState(false);
  const [autopilotGoal, setAutopilotGoal] = useState('');
  const [wishlistOnly, setWishlistOnly] = useState(false);
  const [toasts, setToasts] = useState([]);
  const [engineStatus, setEngineStatus] = useState({ online: false, mode: 'Edge AI Engine' });

  // Sync theme & localStorage
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem(`${STORAGE_KEY}_theme`, JSON.stringify(theme));
  }, [theme]);

  useEffect(() => { localStorage.setItem(`${STORAGE_KEY}_cart`, JSON.stringify(cart)); }, [cart]);
  useEffect(() => { localStorage.setItem(`${STORAGE_KEY}_wishlist`, JSON.stringify(wishlist)); }, [wishlist]);
  useEffect(() => { localStorage.setItem(`${STORAGE_KEY}_compare`, JSON.stringify(compareIds)); }, [compareIds]);
  useEffect(() => { localStorage.setItem(`${STORAGE_KEY}_user`, JSON.stringify(user)); }, [user]);
  useEffect(() => { localStorage.setItem(`${STORAGE_KEY}_wallet`, JSON.stringify(walletBalance)); }, [walletBalance]);
  useEffect(() => { localStorage.setItem(`${STORAGE_KEY}_orders`, JSON.stringify(orders)); }, [orders]);
  useEffect(() => { localStorage.setItem(`${STORAGE_KEY}_automations`, JSON.stringify(automations)); }, [automations]);

  // Probe optional backend non-blockingly
  useEffect(() => {
    probeBackendHealth().then(setEngineStatus);
  }, []);

  // Toast helper
  const notify = (title, detail = '', tone = 'default') => {
    const id = Date.now() + Math.random();
    setToasts((prev) => [...prev.slice(-3), { id, title, detail, tone }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3800);
  };

  const pushLog = (title, detail, level = 'info') => {
    const now = new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
    setAutomationLogs((prev) => [{ id: 'log-' + Date.now() + Math.random(), time: now, level, title, detail }, ...prev.slice(0, 24)]);
  };

  // NLP Parsing & Filtered Results
  const parsedQuery = useMemo(() => (submittedQuery ? parseNaturalQuery(submittedQuery) : null), [submittedQuery]);

  const searchResults = useMemo(() => {
    if (!submittedQuery) return [];
    let list = rankProducts(products, parsedQuery, submittedQuery);
    if (activeCat !== 'All') list = list.filter((p) => p.category === activeCat);
    if (sortBy === 'price_asc') list = [...list].sort((a, b) => a.price - b.price);
    else if (sortBy === 'price_desc') list = [...list].sort((a, b) => b.price - a.price);
    else if (sortBy === 'rating') list = [...list].sort((a, b) => b.rating - a.rating);
    else if (sortBy === 'discount') list = [...list].sort((a, b) => getDiscountPct(b.price, b.oldPrice) - getDiscountPct(a.price, a.oldPrice));
    return list;
  }, [products, submittedQuery, parsedQuery, activeCat, sortBy]);

  const catalogProducts = useMemo(() => {
    let list = [...products];
    if (wishlistOnly) list = list.filter((p) => wishlist.includes(p.id));
    if (activeCat !== 'All') list = list.filter((p) => p.category === activeCat);
    list = list.filter((p) => p.price <= maxPriceFilter);
    if (sortBy === 'price_asc') list.sort((a, b) => a.price - b.price);
    else if (sortBy === 'price_desc') list.sort((a, b) => b.price - a.price);
    else if (sortBy === 'rating') list.sort((a, b) => b.rating - a.rating);
    else if (sortBy === 'discount') list.sort((a, b) => getDiscountPct(b.price, b.oldPrice) - getDiscountPct(a.price, a.oldPrice));
    return list;
  }, [products, wishlistOnly, wishlist, activeCat, maxPriceFilter, sortBy]);

  const flashDeals = useMemo(
    () =>
      [...products]
        .filter((p) => getDiscountPct(p.price, p.oldPrice) >= 20)
        .sort((a, b) => getDiscountPct(b.price, b.oldPrice) - getDiscountPct(a.price, a.oldPrice)),
    [products]
  );

  // Commerce Actions
  const addToCart = (product, silent = false) => {
    if (!product.inStock) {
      addAutomation({
        productId: product.id,
        productName: product.shortName || product.name,
        type: 'restock',
        targetPrice: product.price,
        currentPrice: product.price,
        autoAddToCart: true,
      });
      return;
    }
    setCart((prev) => {
      const existing = prev.find((x) => x.id === product.id);
      if (existing) return prev.map((x) => (x.id === product.id ? { ...x, qty: x.qty + 1 } : x));
      return [...prev, { ...product, qty: 1 }];
    });
    if (!silent) notify('Added to Smart Cart', `${product.shortName || product.name} • ${formatINR(product.price)}`, 'success');
  };

  const updateCartQty = (id, delta) => {
    setCart((prev) =>
      prev
        .map((x) => (x.id === id ? { ...x, qty: x.qty + delta } : x))
        .filter((x) => x.qty > 0)
    );
  };

  const removeFromCart = (id) => setCart((prev) => prev.filter((x) => x.id !== id));

  const toggleWishlist = (id) => {
    setWishlist((prev) => {
      const has = prev.includes(id);
      const prod = products.find((p) => p.id === id);
      notify(has ? 'Removed from Wishlist' : 'Saved to Wishlist', prod?.shortName || '');
      return has ? prev.filter((x) => x !== id) : [...prev, id];
    });
  };

  const toggleCompare = (id) => {
    setCompareIds((prev) => {
      if (prev.includes(id)) return prev.filter((x) => x !== id);
      if (prev.length >= 3) {
        notify('Compare Limit (3/3)', 'Remove an item first to compare another.', 'amber');
        return prev;
      }
      const prod = products.find((p) => p.id === id);
      notify('Queued for AI Compare', `${prod?.shortName || ''} (${prev.length + 1}/3)`);
      return [...prev, id];
    });
  };

  // Search, Voice & Visual AI Handlers
  const runSearch = (text, shouldScroll = true) => {
    const q = (text ?? queryInput).trim();
    if (!q) return;
    setQueryInput(q);
    setSubmittedQuery(q);
    setActiveCat('All');
    setWishlistOnly(false);
    setPage('discover');
    if (shouldScroll) {
      setTimeout(() => resultsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 100);
    }
  };

  const startVoiceSearch = () => {
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) {
      notify('Voice Search', 'Speech recognition works in Chrome / Edge browsers.', 'amber');
      return;
    }
    const rec = new SR();
    rec.lang = 'en-IN';
    setIsListening(true);
    rec.onresult = (e) => {
      const transcript = e.results[0][0].transcript;
      setIsListening(false);
      runSearch(transcript);
      notify('Voice Captured', `"${transcript}"`, 'success');
    };
    rec.onerror = () => setIsListening(false);
    rec.onend = () => setIsListening(false);
    rec.start();
  };

  const handleImageUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setIsScanningImg(true);
    const analysis = await analyzeImageFile(file);
    setTimeout(() => {
      setVisualScan(analysis);
      setIsScanningImg(false);
      setQueryInput(analysis.generatedQuery);
      setSubmittedQuery(analysis.generatedQuery);
      setActiveCat(analysis.category);
      setPage('discover');
      notify('Visual AI Match Ready', `Detected ${analysis.label} (${analysis.confidence}% confidence)`, 'success');
      setTimeout(() => resultsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 120);
    }, 800);
    e.target.value = '';
  };

  // Automation Actions
  const addAutomation = (rule) => {
    const newRule = {
      id: 'auto-' + Date.now(),
      ...rule,
      status: 'watching',
      createdAt: 'Just now',
      lastChecked: 'Just now',
    };
    setAutomations((prev) => [newRule, ...prev]);
    pushLog(
      `Rule Armed: ${rule.productName}`,
      rule.type === 'restock'
        ? `Watching for restock${rule.autoAddToCart ? ' + Auto-Cart enabled' : ''}.`
        : `Target ≤ ${formatINR(rule.targetPrice)}${rule.autoAddToCart ? ' + Auto-Cart enabled' : ''}.`,
      'info'
    );
    notify('Automation Rule Armed', `${rule.productName} is now monitored 24/7`, 'success');
  };

  const deleteAutomation = (id) => {
    setAutomations((prev) => prev.filter((a) => a.id !== id));
    notify('Rule Removed', 'Stopped monitoring this trigger.');
  };

  // Live Market Drop & Restock Simulator (Showcases end-to-end Automation!)
  const simulateMarketDrop = () => {
    const watching = automations.filter((a) => a.status === 'watching');
    if (watching.length === 0) {
      notify('All Rules Already Triggered', 'Create a new automation rule to simulate another live drop!', 'amber');
      return;
    }

    const updatedProducts = products.map((p) => {
      const rule = watching.find((r) => r.productId === p.id);
      if (!rule) return p;
      if (rule.type === 'restock') {
        return {
          ...p,
          inStock: true,
          stockCount: 8,
          badge: 'BACK IN STOCK',
          stores: p.stores.map((s) => (s.store === 'ShopGenie Direct' ? { ...s, inStock: true, delivery: 'Free • Express 1 Day' } : s)),
        };
      }
      const newPrice = Math.max(299, Math.min(rule.targetPrice - 300, Math.round(p.price * 0.92)));
      return {
        ...p,
        price: newPrice,
        badge: 'LIVE DROP',
        priceHistory: [...p.priceHistory.slice(1), newPrice],
        stores: p.stores.map((s) => (s.store === 'ShopGenie Direct' ? { ...s, price: newPrice } : s)),
      };
    });

    setProducts(updatedProducts);

    let triggeredNow = 0;
    let autoCartedCount = 0;

    setAutomations((prev) =>
      prev.map((rule) => {
        if (rule.status !== 'watching') return rule;
        const prod = updatedProducts.find((p) => p.id === rule.productId);
        if (!prod) return rule;

        triggeredNow++;
        if (rule.autoAddToCart) {
          addToCart(prod, true);
          autoCartedCount++;
        }

        pushLog(
          rule.type === 'restock' ? `RESTOCK TRIGGERED: ${prod.shortName}` : `PRICE DROP TRIGGERED: ${prod.shortName}`,
          rule.type === 'restock'
            ? `Item returned in stock at ${formatINR(prod.price)}.${rule.autoAddToCart ? ' Automatically added to Smart Cart!' : ''}`
            : `Price dropped to ${formatINR(prod.price)} (below your ${formatINR(rule.targetPrice)} target).${rule.autoAddToCart ? ' Automatically added to Smart Cart!' : ''}`,
          'success'
        );

        return {
          ...rule,
          currentPrice: prod.price,
          status: 'triggered',
          lastChecked: 'Triggered just now',
        };
      })
    );

    notify(
      `${triggeredNow} Automation Rule${triggeredNow > 1 ? 's' : ''} Executed!`,
      autoCartedCount > 0
        ? `${autoCartedCount} item(s) automatically captured into your Smart Cart.`
        : 'Live prices updated across catalog.',
      'success'
    );
  };

  // Autopilot Bundle Execution
  const executeAutopilotBundle = (pickedProducts, bestCoupon) => {
    pickedProducts.forEach((p) => addToCart(p, true));
    if (bestCoupon) setAppliedCoupon(bestCoupon);
    pushLog(
      'AI Autopilot Executed',
      `Added ${pickedProducts.length} optimal item(s) to cart${bestCoupon ? ` + locked coupon ${bestCoupon.code}` : ''}.`,
      'success'
    );
    notify(
      'Autopilot Cart Ready!',
      `${pickedProducts.length} item(s) added${bestCoupon ? ` • ${bestCoupon.code} applied (-${formatINR(bestCoupon.savings)})` : ''}`,
      'success'
    );
    setCartOpen(true);
  };

  // Order Completion
  const completeOrder = (orderPayload) => {
    const newOrder = {
      id: 'SG-' + Date.now().toString().slice(-6),
      ...orderPayload,
      dateLabel: new Date().toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }),
      deliveryDate: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' }),
      status: 'Confirmed',
    };
    setOrders((prev) => [newOrder, ...prev]);
    setWalletBalance((prev) => Math.max(0, prev - (orderPayload.walletUsed || 0) + (orderPayload.cashbackEarned || 0)));
    setCart([]);
    setAppliedCoupon(null);
    pushLog('Order Confirmed', `${newOrder.id} • Paid ${formatINR(newOrder.total)} • +${formatINR(newOrder.cashbackEarned)} cashback`, 'success');
    notify('Order Confirmed!', `${newOrder.id} • Earned +${formatINR(newOrder.cashbackEarned)} cashback`, 'success');
    return newOrder;
  };

  // Login Handler
  const handleLoginSubmit = (e) => {
    e.preventDefault();
    if (!loginForm.name.trim() || !loginForm.phone.trim()) {
      notify('Missing Details', 'Please enter your name and phone number.', 'amber');
      return;
    }
    const u = {
      name: loginForm.name.trim(),
      email: loginForm.email.trim() || `${loginForm.name.trim().toLowerCase().replace(/\s+/g, '')}@shopgenie.ai`,
      phone: loginForm.phone.trim(),
    };
    setUser(u);
    setLoginOpen(false);
    notify(`Welcome, ${u.name}!`, 'Your ShopGenie Platinum Wallet & AI Automations are synced.', 'success');
  };

  const quickDemoLogin = () => {
    const u = { name: 'Nitish Sharma', email: 'nitish@shopgenie.ai', phone: '9876543210' };
    setUser(u);
    setLoginOpen(false);
    notify('Signed in as Nitish Sharma', 'Demo Platinum Member active.', 'success');
  };

  const cartCount = cart.reduce((s, x) => s + x.qty, 0);
  const activeAutoCount = automations.filter((a) => a.status === 'watching').length;

  const navItems = [
    { id: 'discover', label: 'Discover' },
    { id: 'catalog', label: 'Catalog' },
    { id: 'compare', label: 'AI Compare', badge: compareIds.length || null },
    { id: 'automations', label: 'Automations', badge: activeAutoCount || null },
    { id: 'deals', label: 'Flash Deals' },
    { id: 'orders', label: 'Orders & Wallet' },
  ];

  return (
    <div className="sg-app">
      {/* ===== ENTERPRISE STICKY HEADER ===== */}
      <header className="sg-navbar">
        <div className="sg-nav-container">
          <div className="sg-nav-left">
            <button type="button" className="sg-brand" onClick={() => { setPage('discover'); setWishlistOnly(false); }}>
              <span className="sg-brand-mark"><IconSparkles size={17} /></span>
              <span className="sg-brand-text">
                ShopGenie <b>AI</b>
              </span>
            </button>
            <span className="sg-engine-pill" title="Autonomous Intelligence Status">
              <span className="sg-live-dot" /> {engineStatus.mode}
            </span>
          </div>

          <nav className="sg-nav-links" aria-label="Primary Navigation">
            {navItems.map((item) => (
              <button
                key={item.id}
                type="button"
                className={page === item.id && !wishlistOnly ? 'active' : ''}
                onClick={() => { setPage(item.id); setWishlistOnly(false); setMobileMenu(false); }}
              >
                {item.label}
                {item.badge ? <span className="sg-nav-count">{item.badge}</span> : null}
              </button>
            ))}
          </nav>

          <div className="sg-nav-right">
            <button
              type="button"
              className="sg-btn-autopilot-sm"
              onClick={() => { setAutopilotGoal(''); setAutopilotOpen(true); }}
              title="Launch AI Autopilot Agent"
            >
              <IconBot size={15} /> <span>Autopilot</span>
            </button>

            <button
              type="button"
              className="sg-nav-icon-btn"
              onClick={() => setTheme((t) => (t === 'light' ? 'dark' : 'light'))}
              title="Toggle Light / Dark Theme"
              aria-label="Toggle theme"
            >
              {theme === 'light' ? <IconMoon size={17} /> : <IconSun size={17} />}
            </button>

            <button
              type="button"
              className={`sg-nav-icon-btn ${wishlistOnly ? 'is-active' : ''}`}
              onClick={() => { setPage('catalog'); setWishlistOnly((w) => !w); }}
              title="Saved Wishlist"
            >
              <IconHeart size={17} filled={wishlistOnly} />
              {wishlist.length > 0 && <span className="sg-dot-badge">{wishlist.length}</span>}
            </button>

            {user ? (
              <button
                type="button"
                className="sg-user-chip"
                onClick={() => setPage('orders')}
                title="View Wallet & Orders"
              >
                <span className="sg-avatar-init">{user.name[0].toUpperCase()}</span>
                <span>{user.name.split(' ')[0]}</span>
              </button>
            ) : (
              <button type="button" className="sg-btn-outline-sm" onClick={() => setLoginOpen(true)}>
                Sign In
              </button>
            )}

            <button type="button" className="sg-btn-cart" onClick={() => setCartOpen(true)}>
              <IconShoppingBag size={16} />
              <span>Cart</span>
              <span className="sg-cart-pill">{cartCount}</span>
            </button>

            <button type="button" className="sg-mobile-toggle" onClick={() => setMobileMenu((m) => !m)} aria-label="Menu">
              {mobileMenu ? <IconX size={20} /> : <IconMenu size={20} />}
            </button>
          </div>
        </div>

        {mobileMenu && (
          <div className="sg-mobile-nav">
            {navItems.map((item) => (
              <button
                key={item.id}
                type="button"
                className={page === item.id ? 'active' : ''}
                onClick={() => { setPage(item.id); setWishlistOnly(false); setMobileMenu(false); }}
              >
                {item.label} {item.badge ? `(${item.badge})` : ''}
              </button>
            ))}
          </div>
        )}
      </header>

      {/* ===== MAIN CONTENT ===== */}
      <main className="sg-main">
        {/* ==================== DISCOVER PAGE ==================== */}
        {page === 'discover' && (
          <>
            <section className="sg-hero">
              <div className="sg-hero-glow" aria-hidden="true" />
              <div className="sg-hero-inner">
                <div className="sg-hero-eyebrow">
                  <IconSparkles size={14} />
                  <span>Autonomous AI Commerce Engine • Real-Time Multi-Store Intelligence</span>
                </div>

                <h1 className="sg-hero-title">
                  Describe what you need.
                  <br />
                  <span>AI hunts, compares & saves.</span>
                </h1>

                <p className="sg-hero-sub">
                  Search in natural English or Hinglish, upload any product photo, or launch <b>AI Autopilot</b> to
                  auto-build setups, compare live store prices, and stack verified coupons automatically.
                </p>

                {/* Enterprise AI Command Omnibar */}
                <div className="sg-omnibar-wrap">
                  <div className={`sg-omnibar ${isListening ? 'is-listening' : ''}`}>
                    <span className="sg-omni-search-ico"><IconSearch size={19} /></span>
                    <input
                      value={queryInput}
                      onChange={(e) => setQueryInput(e.target.value)}
                      onKeyDown={(e) => e.key === 'Enter' && runSearch()}
                      placeholder={
                        isListening
                          ? 'Listening… speak e.g. "Laptop under 50000 for coding with good battery"'
                          : 'Try: "Laptop under 50k for coding" or "Behan ke liye gift under 2000"'
                      }
                    />
                    <div className="sg-omni-tools">
                      <button
                        type="button"
                        className={`sg-omni-tool ${isListening ? 'active-rec' : ''}`}
                        onClick={startVoiceSearch}
                        title="Voice Search (English / Hinglish)"
                      >
                        <IconMic size={16} />
                        <span>{isListening ? 'Listening' : 'Voice'}</span>
                      </button>

                      <button
                        type="button"
                        className="sg-omni-tool"
                        onClick={() => fileRef.current?.click()}
                        title="Visual Image Search"
                      >
                        <IconCamera size={16} />
                        <span>Vision</span>
                      </button>
                      <input ref={fileRef} type="file" accept="image/*" hidden onChange={handleImageUpload} />

                      <button type="button" className="sg-btn-primary sg-omni-go" onClick={() => runSearch()}>
                        Search <IconArrowRight size={15} />
                      </button>
                    </div>
                  </div>

                  {/* Visual Scan Preview */}
                  {(isScanningImg || visualScan) && (
                    <div className="sg-visual-banner">
                      {isScanningImg ? (
                        <div className="sg-scan-loading">
                          <span className="sg-scan-beam" />
                          <span>Running Visual AI Feature Extraction & Catalog Matching…</span>
                        </div>
                      ) : (
                        <>
                          <img src={visualScan.previewUrl} alt="Visual query" />
                          <div className="sg-visual-meta">
                            <b><IconSparkles size={13} /> Visual Match: {visualScan.label}</b>
                            <small>
                              Category: {visualScan.category} • Tone: {visualScan.dominantTone} • Confidence: {visualScan.confidence}%
                            </small>
                          </div>
                          <button
                            type="button"
                            className="sg-btn-xs-outline"
                            onClick={() => { setVisualScan(null); setSubmittedQuery(''); setQueryInput(''); setActiveCat('All'); }}
                          >
                            Clear Scan
                          </button>
                        </>
                      )}
                    </div>
                  )}

                  {/* Live NLP Extracted Constraints */}
                  {parsedQuery && submittedQuery && (
                    <div className="sg-nlp-bar">
                      <span className="sg-nlp-label"><IconSparkles size={13} /> AI Parsed Intent:</span>
                      {parsedQuery.categories.map((c) => <span key={c} className="sg-nlp-chip">Category: {c}</span>)}
                      {parsedQuery.maxBudget && <span className="sg-nlp-chip">Budget: ≤ {formatINR(parsedQuery.maxBudget)}</span>}
                      {parsedQuery.minBudget && <span className="sg-nlp-chip">Min: ≥ {formatINR(parsedQuery.minBudget)}</span>}
                      {parsedQuery.purpose && <span className="sg-nlp-chip">Intent: {parsedQuery.purpose}</span>}
                      {parsedQuery.giftFor && <span className="sg-nlp-chip">Gift For: {parsedQuery.giftFor}</span>}
                      {parsedQuery.features.map((f) => <span key={f} className="sg-nlp-chip">{f}</span>)}
                      <span className="sg-nlp-conf">{parsedQuery.confidence}% Confidence</span>
                      <button
                        type="button"
                        className="sg-nlp-clear"
                        onClick={() => { setSubmittedQuery(''); setQueryInput(''); setVisualScan(null); }}
                      >
                        Reset
                      </button>
                    </div>
                  )}
                </div>

                {/* Quick Natural Language Chips */}
                <div className="sg-prompt-chips">
                  {QUICK_PROMPTS.map((p) => (
                    <button key={p} type="button" onClick={() => runSearch(p)}>
                      {p}
                    </button>
                  ))}
                </div>

                {/* Enterprise Autonomous Missions Strip */}
                <div className="sg-autopilot-cta-strip">
                  <div className="sg-acs-left">
                    <div className="sg-acs-icon"><IconBot size={20} /></div>
                    <div>
                      <b>Need a complete multi-item setup or automated price hunt?</b>
                      <p>Let ShopGenie Autopilot plan your budget, compare stores, and auto-apply the highest-value coupon.</p>
                    </div>
                  </div>
                  <div className="sg-acs-actions">
                    {AUTOPILOT_MISSIONS.slice(0, 2).map((m) => (
                      <button
                        key={m.id}
                        type="button"
                        className="sg-btn-outline-sm"
                        onClick={() => { setAutopilotGoal(m.prompt); setAutopilotOpen(true); }}
                      >
                        <IconZap size={13} /> {m.label}
                      </button>
                    ))}
                    <button
                      type="button"
                      className="sg-btn-primary"
                      onClick={() => { setAutopilotGoal(queryInput || AUTOPILOT_MISSIONS[0].prompt); setAutopilotOpen(true); }}
                    >
                      Open Autopilot
                    </button>
                  </div>
                </div>

                {/* Trust & Telemetry Stats */}
                <div className="sg-hero-metrics">
                  <div><strong>50+</strong><span>Marketplaces Tracked</span></div>
                  <div><strong>₹3,420</strong><span>Avg. Savings / Order</span></div>
                  <div><strong>24/7</strong><span>Price-Drop Automation</span></div>
                  <div><strong>4.9★</strong><span>Verified Buyer Score</span></div>
                </div>
              </div>
            </section>

            {/* Results or Featured Section */}
            <section className="sg-content-wrap" ref={resultsRef}>
              {submittedQuery ? (
                <>
                  <div className="sg-results-header">
                    <div>
                      <span className="sg-pill-ai"><IconSparkles size={12} /> AI RANKED RESULTS</span>
                      <h2>Matches for “{submittedQuery}”</h2>
                      <p>{searchResults.length} verified product{searchResults.length !== 1 ? 's' : ''} ranked by AI Match Score & live lowest store price.</p>
                    </div>
                    <div className="sg-results-actions">
                      {searchResults.length >= 2 && (
                        <button
                          type="button"
                          className="sg-btn-outline"
                          onClick={() => {
                            setCompareIds(searchResults.slice(0, 3).map((p) => p.id));
                            setPage('compare');
                          }}
                        >
                          <IconScale size={15} /> Auto-Compare Top {Math.min(3, searchResults.length)}
                        </button>
                      )}
                      <button
                        type="button"
                        className="sg-btn-primary"
                        onClick={() => { setAutopilotGoal(submittedQuery); setAutopilotOpen(true); }}
                      >
                        <IconBot size={15} /> Optimize with Autopilot
                      </button>
                    </div>
                  </div>

                  {searchResults.length === 0 ? (
                    <div className="sg-empty-card">
                      <h3>No exact match within that tight constraint</h3>
                      <p>Try widening your budget, clearing category filter, or let AI Autopilot find the closest alternative.</p>
                      <div className="sg-empty-btns">
                        <button type="button" className="sg-btn-outline" onClick={() => { setSubmittedQuery(''); setQueryInput(''); setActiveCat('All'); }}>
                          Show All Curated Products
                        </button>
                        <button type="button" className="sg-btn-primary" onClick={() => { setAutopilotGoal(submittedQuery); setAutopilotOpen(true); }}>
                          Run AI Autopilot
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="sg-product-grid">
                      {searchResults.map((p) => (
                        <ProductCard
                          key={p.id}
                          product={p}
                          isWished={wishlist.includes(p.id)}
                          isCompared={compareIds.includes(p.id)}
                          onToggleWish={toggleWishlist}
                          onToggleCompare={toggleCompare}
                          onAddToCart={addToCart}
                          onSelect={setSelectedProduct}
                          onQuickAlert={(prod, type) =>
                            addAutomation({
                              productId: prod.id,
                              productName: prod.shortName || prod.name,
                              type,
                              targetPrice: prod.price,
                              currentPrice: prod.price,
                              autoAddToCart: true,
                            })
                          }
                        />
                      ))}
                    </div>
                  )}
                </>
              ) : (
                <>
                  {/* Category Filter Bar */}
                  <div className="sg-section-header-bar">
                    <div>
                      <h2>Curated Intelligence Picks</h2>
                      <p>Real-time price-verified products across electronics, wearables, beauty & lifestyle.</p>
                    </div>
                    <div className="sg-sort-box">
                      <IconSliders size={15} />
                      <select value={sortBy} onChange={(e) => setSortBy(e.target.value)} aria-label="Sort products">
                        <option value="ai_match">Sort: AI Featured</option>
                        <option value="price_asc">Price: Low to High</option>
                        <option value="price_desc">Price: High to Low</option>
                        <option value="rating">Highest Rated</option>
                        <option value="discount">Steepest Discount</option>
                      </select>
                    </div>
                  </div>

                  <div className="sg-cat-pills">
                    {CATEGORIES.map((c) => (
                      <button
                        key={c}
                        type="button"
                        className={activeCat === c ? 'active' : ''}
                        onClick={() => setActiveCat(c)}
                      >
                        {c}
                      </button>
                    ))}
                  </div>

                  <div className="sg-product-grid">
                    {catalogProducts.slice(0, 8).map((p) => (
                      <ProductCard
                        key={p.id}
                        product={p}
                        isWished={wishlist.includes(p.id)}
                        isCompared={compareIds.includes(p.id)}
                        onToggleWish={toggleWishlist}
                        onToggleCompare={toggleCompare}
                        onAddToCart={addToCart}
                        onSelect={setSelectedProduct}
                        onQuickAlert={(prod, type) =>
                          addAutomation({
                            productId: prod.id,
                            productName: prod.shortName || prod.name,
                            type,
                            targetPrice: prod.price,
                            currentPrice: prod.price,
                            autoAddToCart: true,
                          })
                        }
                      />
                    ))}
                  </div>

                  {catalogProducts.length > 8 && (
                    <div className="sg-center-cta">
                      <button type="button" className="sg-btn-outline" onClick={() => setPage('catalog')}>
                        Explore Full {products.length}-Item Catalog <IconArrowRight size={15} />
                      </button>
                    </div>
                  )}

                  {/* Enterprise Capabilities Showcase */}
                  <div className="sg-feature-bento">
                    <div className="sg-bento-card" onClick={() => setPage('automations')}>
                      <div className="sg-bento-ico"><IconBell size={20} /></div>
                      <h3>Autonomous Price-Drop Hunters</h3>
                      <p>Arm target prices or restock alerts and let ShopGenie auto-capture items into your cart the second a drop hits.</p>
                      <span>Open Automation Hub →</span>
                    </div>
                    <div className="sg-bento-card" onClick={() => setPage('compare')}>
                      <div className="sg-bento-ico"><IconScale size={20} /></div>
                      <h3>AI Side-by-Side Verdict</h3>
                      <p>Compare up to 3 products across live marketplace pricing, specs, ratings & 30-day buy signals with an instant winner.</p>
                      <span>Open AI Compare →</span>
                    </div>
                    <div className="sg-bento-card" onClick={() => setCartOpen(true)}>
                      <div className="sg-bento-ico"><IconTrendingDown size={20} /></div>
                      <h3>Zero-Effort Coupon Stacking</h3>
                      <p>Smart Cart tests all verified promo codes automatically, applies maximum savings & stacks 3% instant Wallet Cashback.</p>
                      <span>Open Smart Cart →</span>
                    </div>
                  </div>
                </>
              )}
            </section>
          </>
        )}

        {/* ==================== CATALOG / WISHLIST PAGE ==================== */}
        {page === 'catalog' && (
          <section className="sg-section-page">
            <div className="sg-page-hero-bar">
              <div>
                <span className="sg-pill-ai">
                  {wishlistOnly ? <><IconHeart size={13} filled /> SAVED WISHLIST</> : <><IconShield size={13} /> VERIFIED MULTI-STORE CATALOG</>}
                </span>
                <h1>{wishlistOnly ? `Your Saved Wishlist (${wishlist.length})` : `All Verified Products (${catalogProducts.length})`}</h1>
                <p>Filter by category, budget cap or discount — every price is benchmarked against Amazon, Flipkart & Croma.</p>
              </div>
              {wishlistOnly && (
                <button type="button" className="sg-btn-outline" onClick={() => setWishlistOnly(false)}>
                  View Full Catalog
                </button>
              )}
            </div>

            <div className="sg-filter-toolbar">
              <div className="sg-cat-pills">
                {CATEGORIES.map((c) => (
                  <button key={c} type="button" className={activeCat === c ? 'active' : ''} onClick={() => setActiveCat(c)}>
                    {c}
                  </button>
                ))}
              </div>
              <div className="sg-filter-controls">
                <div className="sg-budget-slider">
                  <label>Max Budget: <b>{formatINR(maxPriceFilter)}</b></label>
                  <input
                    type="range"
                    min="1000"
                    max="100000"
                    step="1000"
                    value={maxPriceFilter}
                    onChange={(e) => setMaxPriceFilter(Number(e.target.value))}
                  />
                </div>
                <div className="sg-sort-box">
                  <IconSliders size={15} />
                  <select value={sortBy} onChange={(e) => setSortBy(e.target.value)}>
                    <option value="ai_match">AI Featured</option>
                    <option value="price_asc">Price: Low → High</option>
                    <option value="price_desc">Price: High → Low</option>
                    <option value="rating">Top Rated</option>
                    <option value="discount">Max Discount</option>
                  </select>
                </div>
              </div>
            </div>

            {catalogProducts.length === 0 ? (
              <div className="sg-empty-card">
                <h3>{wishlistOnly ? 'Your wishlist is empty' : 'No products under this filter'}</h3>
                <p>{wishlistOnly ? 'Tap the heart icon on any product to save it here.' : 'Try raising the max budget slider or selecting All categories.'}</p>
                <button type="button" className="sg-btn-primary" onClick={() => { setActiveCat('All'); setMaxPriceFilter(100000); setWishlistOnly(false); }}>
                  Reset Filters
                </button>
              </div>
            ) : (
              <div className="sg-product-grid">
                {catalogProducts.map((p) => (
                  <ProductCard
                    key={p.id}
                    product={p}
                    isWished={wishlist.includes(p.id)}
                    isCompared={compareIds.includes(p.id)}
                    onToggleWish={toggleWishlist}
                    onToggleCompare={toggleCompare}
                    onAddToCart={addToCart}
                    onSelect={setSelectedProduct}
                    onQuickAlert={(prod, type) =>
                      addAutomation({
                        productId: prod.id,
                        productName: prod.shortName || prod.name,
                        type,
                        targetPrice: prod.price,
                        currentPrice: prod.price,
                        autoAddToCart: true,
                      })
                    }
                  />
                ))}
              </div>
            )}
          </section>
        )}

        {/* ==================== AI COMPARE PAGE ==================== */}
        {page === 'compare' && (
          <CompareView
            products={products}
            compareIds={compareIds}
            onToggleCompare={toggleCompare}
            onClearCompare={() => setCompareIds([])}
            onAddToCart={addToCart}
            onSelectProduct={setSelectedProduct}
          />
        )}

        {/* ==================== AUTOMATION HUB PAGE ==================== */}
        {page === 'automations' && (
          <AutomationHub
            products={products}
            automations={automations}
            automationLogs={automationLogs}
            onAddAutomation={addAutomation}
            onDeleteAutomation={deleteAutomation}
            onSimulateMarketDrop={simulateMarketDrop}
            onOpenAutopilot={() => { setAutopilotGoal(''); setAutopilotOpen(true); }}
          />
        )}

        {/* ==================== FLASH DEALS PAGE ==================== */}
        {page === 'deals' && (
          <section className="sg-section-page">
            <div className="sg-page-hero-bar">
              <div>
                <span className="sg-pill-ai"><IconZap size={13} /> VERIFIED 20%+ PRICE DROPS</span>
                <h1>Flash Deals & 90-Day Lows</h1>
                <p>Every item below is verified at least 20% under MRP and beats competing Indian marketplaces.</p>
              </div>
              <button type="button" className="sg-btn-primary" onClick={() => setPage('automations')}>
                <IconBell size={15} /> Set Custom Drop Alerts
              </button>
            </div>
            <div className="sg-product-grid">
              {flashDeals.map((p) => (
                <ProductCard
                  key={p.id}
                  product={p}
                  isWished={wishlist.includes(p.id)}
                  isCompared={compareIds.includes(p.id)}
                  onToggleWish={toggleWishlist}
                  onToggleCompare={toggleCompare}
                  onAddToCart={addToCart}
                  onSelect={setSelectedProduct}
                  onQuickAlert={(prod, type) =>
                    addAutomation({
                      productId: prod.id,
                      productName: prod.shortName || prod.name,
                      type,
                      targetPrice: prod.price,
                      currentPrice: prod.price,
                      autoAddToCart: true,
                    })
                  }
                />
              ))}
            </div>
          </section>
        )}

        {/* ==================== ORDERS & WALLET PAGE ==================== */}
        {page === 'orders' && (
          <OrdersWalletView
            user={user}
            walletBalance={walletBalance}
            orders={orders}
            onOpenLogin={() => setLoginOpen(true)}
            onReorder={(item) => {
              const live = products.find((p) => p.id === item.id) || item;
              addToCart(live);
              setCartOpen(true);
            }}
          />
        )}
      </main>

      {/* ===== FLOATING COMPARE DOCK ===== */}
      {compareIds.length > 0 && page !== 'compare' && (
        <div className="sg-compare-dock">
          <div className="sg-cd-items">
            <IconScale size={16} />
            <span><b>{compareIds.length}/3</b> queued for AI Compare</span>
            <div className="sg-cd-thumbs">
              {compareIds.map((id) => {
                const p = products.find((x) => x.id === id);
                return p ? <img key={id} src={p.image} alt={p.shortName} title={p.shortName} /> : null;
              })}
            </div>
          </div>
          <div className="sg-cd-btns">
            <button type="button" className="sg-btn-xs-outline" onClick={() => setCompareIds([])}>Clear</button>
            <button type="button" className="sg-btn-xs-primary" onClick={() => setPage('compare')}>
              Compare Now →
            </button>
          </div>
        </div>
      )}

      {/* ===== FOOTER ===== */}
      <footer className="sg-footer">
        <div className="sg-footer-inner">
          <div className="sg-footer-brand">
            <div className="sg-brand">
              <span className="sg-brand-mark"><IconSparkles size={15} /></span>
              <span className="sg-brand-text">ShopGenie <b>AI</b></span>
            </div>
            <p>Autonomous AI shopping intelligence built for transparent multi-store price comparison, automated savings & instant checkout.</p>
          </div>
          <div className="sg-footer-cols">
            <div>
              <h4>Platform</h4>
              <button type="button" onClick={() => setPage('discover')}>AI Search & Vision</button>
              <button type="button" onClick={() => { setAutopilotGoal(''); setAutopilotOpen(true); }}>AI Autopilot Agent</button>
              <button type="button" onClick={() => setPage('compare')}>Side-by-Side Compare</button>
              <button type="button" onClick={() => setPage('automations')}>Automation Hub</button>
            </div>
            <div>
              <h4>Assurance</h4>
              <span>100% Genuine Brand Warranty</span>
              <span>Razorpay 256-Bit Checkout</span>
              <span>7-Day Zero-Questions Return</span>
              <span>Ambala • Chandigarh • Pan-India</span>
            </div>
          </div>
        </div>
        <div className="sg-footer-bottom">
          <span>© 2026 ShopGenie AI Technologies. Engineered for Smart Commerce.</span>
          <span>Built with React 19 • Autonomous NLP & Telemetry Engine</span>
        </div>
      </footer>

      {/* ===== MODALS & DRAWERS ===== */}
      <ProductModal
        product={selectedProduct}
        onClose={() => setSelectedProduct(null)}
        onAddToCart={addToCart}
        onAddAutomation={addAutomation}
        onToggleCompare={toggleCompare}
        isCompared={selectedProduct ? compareIds.includes(selectedProduct.id) : false}
      />

      {autopilotOpen && (
        <AutopilotModal
          isOpen={autopilotOpen}
          initialGoal={autopilotGoal}
          products={products}
          onClose={() => setAutopilotOpen(false)}
          onExecuteBundle={executeAutopilotBundle}
        />
      )}

      <CartDrawer
        isOpen={cartOpen}
        cart={cart}
        products={products}
        user={user}
        walletBalance={walletBalance}
        appliedCoupon={appliedCoupon}
        onClose={() => setCartOpen(false)}
        onUpdateQty={updateCartQty}
        onRemove={removeFromCart}
        onAddToCart={addToCart}
        onApplyCoupon={setAppliedCoupon}
        onCompleteOrder={completeOrder}
        onRequireLogin={() => { setCartOpen(false); setLoginOpen(true); notify('Sign in to Checkout', 'Quick 1-click Demo Login available inside.', 'amber'); }}
      />

      {/* Sign In Modal */}
      {loginOpen && (
        <div className="sg-modal-backdrop" onClick={() => setLoginOpen(false)}>
          <div className="sg-modal-shell sg-login-modal" onClick={(e) => e.stopPropagation()}>
            <button type="button" className="sg-modal-close" onClick={() => setLoginOpen(false)}>
              <IconX size={18} />
            </button>
            <div className="sg-login-head">
              <span className="sg-brand-mark large"><IconSparkles size={20} /></span>
              <h2>Sign in to ShopGenie AI</h2>
              <p>Sync your ₹{walletBalance.toLocaleString('en-IN')} Platinum Wallet, Price Alerts & Orders.</p>
            </div>
            <form className="sg-login-form" onSubmit={handleLoginSubmit}>
              <div className="sg-field">
                <label>Full Name</label>
                <input
                  placeholder="e.g. Nitish Sharma"
                  value={loginForm.name}
                  onChange={(e) => setLoginForm({ ...loginForm, name: e.target.value })}
                />
              </div>
              <div className="sg-field">
                <label>Phone Number</label>
                <input
                  placeholder="+91 98765 43210"
                  value={loginForm.phone}
                  onChange={(e) => setLoginForm({ ...loginForm, phone: e.target.value })}
                />
              </div>
              <div className="sg-field">
                <label>Email (Optional)</label>
                <input
                  type="email"
                  placeholder="you@domain.com"
                  value={loginForm.email}
                  onChange={(e) => setLoginForm({ ...loginForm, email: e.target.value })}
                />
              </div>
              <button type="submit" className="sg-btn-primary sg-btn-full sg-btn-lg">
                Continue Securely →
              </button>
            </form>
            <div className="sg-login-divider"><span>OR</span></div>
            <button type="button" className="sg-btn-outline sg-btn-full" onClick={quickDemoLogin}>
              <IconUser size={15} /> Instant 1-Click Demo Login (Nitish Sharma)
            </button>
          </div>
        </div>
      )}

      {/* Floating Clara AI Concierge */}
      <ConciergeChat
        products={products}
        onSelectProduct={setSelectedProduct}
        onAddToCart={addToCart}
        onRunSearch={runSearch}
        onOpenAutopilot={(g) => { setAutopilotGoal(g); setAutopilotOpen(true); }}
        onRunCompare={(ids) => { setCompareIds(ids.slice(0, 3)); setPage('compare'); }}
      />

      {/* Live Toast Stack */}
      <div className="sg-toast-stack" aria-live="polite">
        {toasts.map((t) => (
          <div key={t.id} className={`sg-toast ${t.tone}`}>
            <IconCheckCircle size={17} />
            <div>
              <b>{t.title}</b>
              {t.detail && <p>{t.detail}</p>}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
