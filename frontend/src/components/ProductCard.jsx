import { useState } from 'react';
import { formatINR, getDiscountPct, getBestStore } from '../engine/aiEngine';
import { IconHeart, IconScale, IconSparkles, IconStar, IconShoppingBag, IconBell, IconCheck } from './Icons';

export default function ProductCard({
  product,
  isWished,
  isCompared,
  onToggleWish,
  onToggleCompare,
  onAddToCart,
  onSelect,
  onQuickAlert,
}) {
  const [imgFailed, setImgFailed] = useState(false);
  const discount = getDiscountPct(product.price, product.oldPrice);
  const bestStore = getBestStore(product);
  const savedAmount = Math.max(0, (product.oldPrice || product.price) - product.price);
  const specHighlights = Object.values(product.specs || {}).slice(0, 2);

  return (
    <article className={`sg-pcard ${!product.inStock ? 'is-oos' : ''}`}>
      <div className="sg-pcard-media" onClick={() => onSelect(product)}>
        {!imgFailed && product.image ? (
          <img
            src={product.image}
            alt={product.name}
            loading="lazy"
            onError={() => setImgFailed(true)}
          />
        ) : (
          <div className="sg-pcard-fallback" style={{ background: `linear-gradient(135deg, ${product.accent || '#4f46e5'}22, ${product.accent || '#4f46e5'}44)` }}>
            <span>{product.emoji}</span>
          </div>
        )}

        <div className="sg-pcard-badges-left">
          {product.aiScore && (
            <span className="sg-pill-ai">
              <IconSparkles size={12} /> {product.aiScore}% Match
            </span>
          )}
          {discount > 0 && <span className="sg-pill-off">-{discount}%</span>}
          {!product.inStock && <span className="sg-pill-oos">Out of Stock</span>}
        </div>

        <div className="sg-pcard-actions-top">
          <button
            type="button"
            className={`sg-icon-fab ${isWished ? 'active-wish' : ''}`}
            title={isWished ? 'Remove from Wishlist' : 'Save to Wishlist'}
            onClick={(e) => { e.stopPropagation(); onToggleWish(product.id); }}
          >
            <IconHeart size={15} filled={isWished} />
          </button>
          <button
            type="button"
            className={`sg-icon-fab ${isCompared ? 'active-compare' : ''}`}
            title={isCompared ? 'Remove from AI Compare' : 'Add to AI Compare'}
            onClick={(e) => { e.stopPropagation(); onToggleCompare(product.id); }}
          >
            {isCompared ? <IconCheck size={15} /> : <IconScale size={15} />}
          </button>
        </div>
      </div>

      <div className="sg-pcard-body">
        <div className="sg-pcard-meta">
          <span className="sg-brand-tag">{product.brand} • {product.category}</span>
          <span className="sg-rating-pill">
            <IconStar size={12} /> {product.rating}
            <small>({(product.reviews || 0).toLocaleString('en-IN')})</small>
          </span>
        </div>

        <h3 className="sg-pcard-title" onClick={() => onSelect(product)}>
          {product.name}
        </h3>

        {product.aiReasons?.length > 0 ? (
          <p className="sg-ai-reason-line">
            <IconSparkles size={12} /> {product.aiReasons[0]}
          </p>
        ) : (
          <p className="sg-pcard-desc">{product.desc}</p>
        )}

        <div className="sg-spec-pills">
          {specHighlights.map((s, idx) => (
            <span key={idx} className="sg-spec-chip">{s}</span>
          ))}
        </div>

        <div className="sg-store-strip" onClick={() => onSelect(product)}>
          <div>
            <span className="sg-live-dot" />
            <span>Lowest on <b>{bestStore.store}</b></span>
          </div>
          <span className="sg-compare-link">Compare {product.stores?.length || 3} stores →</span>
        </div>

        <div className="sg-price-row">
          <div className="sg-price-main">
            <strong>{formatINR(product.price)}</strong>
            {product.oldPrice > product.price && <s>{formatINR(product.oldPrice)}</s>}
          </div>
          {savedAmount > 0 && <span className="sg-save-chip">Save {formatINR(savedAmount)}</span>}
        </div>

        <div className="sg-pcard-cta">
          {product.inStock ? (
            <button type="button" className="sg-btn-primary sg-btn-full" onClick={() => onAddToCart(product)}>
              <IconShoppingBag size={15} /> Add to Cart
            </button>
          ) : (
            <button type="button" className="sg-btn-amber sg-btn-full" onClick={() => onQuickAlert(product, 'restock')}>
              <IconBell size={15} /> Auto-Restock Alert
            </button>
          )}
          <button type="button" className="sg-btn-ghost" onClick={() => onSelect(product)}>
            Inspect
          </button>
        </div>
      </div>
    </article>
  );
}
