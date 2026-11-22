import { useState } from 'react';
import { formatINR, getDiscountPct } from '../engine/aiEngine';
import PriceChart from './PriceChart';
import {
  IconX, IconStar, IconShield, IconMapPin, IconExternalLink,
  IconSparkles, IconShoppingBag, IconBell, IconCheckCircle, IconScale, IconTruck
} from './Icons';

export default function ProductModal({
  product,
  onClose,
  onAddToCart,
  onAddAutomation,
  onToggleCompare,
  isCompared,
}) {
  const [activeMap, setActiveMap] = useState(null);
  const [targetPrice, setTargetPrice] = useState(Math.round((product?.price || 1000) * 0.94));
  const [autoCart, setAutoCart] = useState(true);
  const [alertSaved, setAlertSaved] = useState(false);

  if (!product) return null;

  const discount = getDiscountPct(product.price, product.oldPrice);
  const sortedStores = [...(product.stores || [])].sort((a, b) => a.price - b.price);
  const maxStorePrice = sortedStores.length ? Math.max(...sortedStores.map((s) => s.price)) : product.price;
  const emiPerMonth = Math.round(product.price / 6);

  const handleCreateAlert = (e) => {
    e.preventDefault();
    onAddAutomation({
      productId: product.id,
      productName: product.shortName || product.name,
      type: product.inStock ? 'price_drop' : 'restock',
      targetPrice: Number(targetPrice) || product.price,
      currentPrice: product.price,
      autoAddToCart: autoCart,
    });
    setAlertSaved(true);
  };

  return (
    <div className="sg-modal-backdrop" onClick={onClose}>
      <div className="sg-modal-shell sg-modal-xl" onClick={(e) => e.stopPropagation()}>
        <button type="button" className="sg-modal-close" onClick={onClose} aria-label="Close product modal">
          <IconX size={18} />
        </button>

        <div className="sg-pmodal-grid">
          {/* Left Column: Image, Price History, AI Verdict */}
          <div className="sg-pmodal-left">
            <div className="sg-pmodal-img-wrap">
              <img src={product.image} alt={product.name} />
              <div className="sg-pmodal-badges">
                {product.badge && <span className="sg-pill-ai">{product.badge}</span>}
                {discount > 0 && <span className="sg-pill-off">-{discount}% OFF</span>}
              </div>
            </div>

            <PriceChart history={product.priceHistory} buySignal={product.buySignal} />

            <div className="sg-verdict-box">
              <div className="sg-verdict-head">
                <IconSparkles size={16} />
                <span>Why ShopGenie AI Recommends This</span>
              </div>
              <ul className="sg-verdict-list">
                {(product.whyBest || []).map((line, i) => (
                  <li key={i}><IconCheckCircle size={14} /> {line}</li>
                ))}
              </ul>
              <div className="sg-pros-cons">
                <div>
                  <small className="text-emerald">STRENGTHS</small>
                  {(product.pros || []).map((p, i) => <p key={i}>+ {p}</p>)}
                </div>
                <div>
                  <small className="text-amber">TRADE-OFFS</small>
                  {(product.cons || []).map((c, i) => <p key={i}>– {c}</p>)}
                </div>
              </div>
            </div>
          </div>

          {/* Right Column: Pricing, Specs, Multi-Store Compare, Nearby Map, Automation */}
          <div className="sg-pmodal-right">
            <div className="sg-pmodal-header">
              <span className="sg-brand-tag">{product.brand} • {product.category} • SKU {product.sku}</span>
              <h2>{product.name}</h2>
              <div className="sg-pmodal-rating-row">
                <span className="sg-rating-pill"><IconStar size={13} /> {product.rating} ({product.reviews?.toLocaleString('en-IN')} verified reviews)</span>
                <span className={`sg-stock-pill ${product.inStock ? 'in' : 'out'}`}>
                  {product.inStock ? `In Stock (${product.stockCount} units)` : 'Out of Stock — Restocking'}
                </span>
              </div>
              <p className="sg-pmodal-desc">{product.desc}</p>
            </div>

            <div className="sg-pmodal-price-box">
              <div>
                <div className="sg-price-main large">
                  <strong>{formatINR(product.price)}</strong>
                  {product.oldPrice > product.price && <s>{formatINR(product.oldPrice)}</s>}
                  {discount > 0 && <span className="sg-save-chip">Save {formatINR(product.oldPrice - product.price)}</span>}
                </div>
                <p className="sg-emi-line">
                  <IconTruck size={14} /> Free Express Delivery • No-Cost EMI from <b>{formatINR(emiPerMonth)}/mo</b>
                </p>
              </div>
              <div className="sg-pmodal-cta-row">
                {product.inStock ? (
                  <button
                    type="button"
                    className="sg-btn-primary"
                    onClick={() => { onAddToCart(product); onClose(); }}
                  >
                    <IconShoppingBag size={16} /> Add to Cart — {formatINR(product.price)}
                  </button>
                ) : (
                  <button
                    type="button"
                    className="sg-btn-amber"
                    onClick={handleCreateAlert}
                  >
                    <IconBell size={16} /> Notify & Auto-Cart on Restock
                  </button>
                )}
                <button
                  type="button"
                  className={`sg-btn-outline ${isCompared ? 'is-active' : ''}`}
                  onClick={() => onToggleCompare(product.id)}
                >
                  <IconScale size={15} /> {isCompared ? 'In Compare' : 'Compare'}
                </button>
              </div>
            </div>

            {/* Key Specs */}
            <div className="sg-section-block">
              <h4>Technical Specifications</h4>
              <div className="sg-specs-grid">
                {Object.entries(product.specs || {}).map(([k, v]) => (
                  <div key={k} className="sg-spec-cell">
                    <span>{k}</span>
                    <b>{v}</b>
                  </div>
                ))}
              </div>
            </div>

            {/* Multi-Store Live Price Comparison */}
            <div className="sg-section-block">
              <div className="sg-section-title-row">
                <h4>Live Multi-Store Price Comparison</h4>
                <span className="sg-mini-pill"><IconShield size={12} /> Verified Today</span>
              </div>
              <div className="sg-store-list">
                {sortedStores.map((s, idx) => {
                  const diff = maxStorePrice - s.price;
                  return (
                    <div key={s.store} className={`sg-store-row ${idx === 0 ? 'is-best' : ''}`}>
                      <div>
                        <div className="sg-store-name">
                          <b>{s.store}</b>
                          {idx === 0 && <span className="sg-best-badge">LOWEST PRICE</span>}
                        </div>
                        <small>{s.delivery} • {s.inStock ? 'In Stock' : 'Out of Stock'}</small>
                      </div>
                      <div className="sg-store-right">
                        <div className="sg-store-price-col">
                          <strong>{formatINR(s.price)}</strong>
                          {idx === 0 && diff > 0 && <small className="text-emerald">Saves {formatINR(diff)}</small>}
                        </div>
                        {s.link === '#direct' ? (
                          <button
                            type="button"
                            className="sg-btn-xs-primary"
                            disabled={!product.inStock}
                            onClick={() => { onAddToCart(product); onClose(); }}
                          >
                            Buy Direct
                          </button>
                        ) : (
                          <a href={s.link} target="_blank" rel="noreferrer" className="sg-btn-xs-outline">
                            Visit <IconExternalLink size={12} />
                          </a>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Automated Price-Drop Rule Builder */}
            <div className="sg-auto-box">
              <div className="sg-auto-box-head">
                <IconBell size={16} />
                <div>
                  <h4>Autonomous Price-Drop & Auto-Cart Trigger</h4>
                  <small>ShopGenie monitors 4+ stores every 15 mins and acts automatically.</small>
                </div>
              </div>
              {alertSaved ? (
                <div className="sg-auto-confirmed">
                  <IconCheckCircle size={16} /> Automation active! Watching {product.shortName} for ≤ {formatINR(targetPrice)}.
                </div>
              ) : (
                <form className="sg-auto-form" onSubmit={handleCreateAlert}>
                  <div className="sg-auto-input-group">
                    <label>Target Price (₹)</label>
                    <input
                      type="number"
                      min="100"
                      max={product.price}
                      value={targetPrice}
                      onChange={(e) => setTargetPrice(e.target.value)}
                    />
                  </div>
                  <label className="sg-checkbox-inline">
                    <input type="checkbox" checked={autoCart} onChange={(e) => setAutoCart(e.target.checked)} />
                    <span>Auto-add to cart when triggered</span>
                  </label>
                  <button type="submit" className="sg-btn-dark">Activate Automation</button>
                </form>
              )}
            </div>

            {/* Nearby Offline Retail Stores */}
            {product.nearby?.length > 0 && (
              <div className="sg-section-block">
                <h4>Nearby Offline Retail Stores</h4>
                <div className="sg-nearby-list">
                  {product.nearby.map((n) => (
                    <div key={n.name} className="sg-nearby-row">
                      <div>
                        <b><IconMapPin size={14} /> {n.name}</b>
                        <small>{n.dist} away • {n.stock} • {formatINR(n.price)}</small>
                      </div>
                      <button
                        type="button"
                        className="sg-btn-xs-outline"
                        onClick={() => setActiveMap(activeMap?.name === n.name ? null : n)}
                      >
                        {activeMap?.name === n.name ? 'Hide Map' : 'View Map'}
                      </button>
                    </div>
                  ))}
                </div>
                {activeMap && (
                  <div className="sg-map-embed">
                    <iframe
                      title={activeMap.name}
                      src={`https://maps.google.com/maps?q=${encodeURIComponent(activeMap.name + ' ' + (activeMap.city || 'India'))}&output=embed`}
                      loading="lazy"
                    />
                    <a
                      href={`https://www.google.com/maps/search/${encodeURIComponent(activeMap.name)}`}
                      target="_blank"
                      rel="noreferrer"
                      className="sg-map-ext"
                    >
                      Open Directions in Google Maps <IconExternalLink size={12} />
                    </a>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
