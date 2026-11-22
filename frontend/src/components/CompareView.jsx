import { formatINR, getBestStore, getDiscountPct } from '../engine/aiEngine';
import { IconScale, IconSparkles, IconShoppingBag, IconX, IconAward, IconStar, IconPlus } from './Icons';

export default function CompareView({
  products,
  compareIds,
  onToggleCompare,
  onClearCompare,
  onAddToCart,
  onSelectProduct,
}) {
  const items = compareIds
    .map((id) => products.find((p) => p.id === id))
    .filter(Boolean);

  const suggestions = products.filter((p) => !compareIds.includes(p.id)).slice(0, 6);

  // Determine overall AI Winner (Value Score = rating * 20 + discount% - normalized price)
  let winnerId = null;
  if (items.length >= 2) {
    const maxPrice = Math.max(...items.map((i) => i.price));
    const scored = items.map((i) => ({
      id: i.id,
      score: i.rating * 22 + getDiscountPct(i.price, i.oldPrice) * 0.6 + (1 - i.price / Math.max(1, maxPrice)) * 18,
    }));
    scored.sort((a, b) => b.score - a.score);
    winnerId = scored[0].id;
  }

  const lowestPrice = items.length ? Math.min(...items.map((i) => i.price)) : 0;
  const highestRating = items.length ? Math.max(...items.map((i) => i.rating)) : 0;
  const highestDiscount = items.length ? Math.max(...items.map((i) => getDiscountPct(i.price, i.oldPrice))) : 0;

  return (
    <section className="sg-section-page">
      <div className="sg-page-hero-bar">
        <div>
          <span className="sg-pill-ai"><IconScale size={13} /> AI SIDE-BY-SIDE INTELLIGENCE</span>
          <h1>Compare Products</h1>
          <p>Compare up to 3 products across live store pricing, specs, ratings & ShopGenie AI Value Score.</p>
        </div>
        {items.length > 0 && (
          <button type="button" className="sg-btn-outline" onClick={onClearCompare}>
            Clear All ({items.length}/3)
          </button>
        )}
      </div>

      {items.length === 0 ? (
        <div className="sg-empty-card">
          <div className="sg-empty-icon"><IconScale size={28} /></div>
          <h3>No products selected for comparison</h3>
          <p>Pick any 2 or 3 products below to run an automated AI spec-by-spec verdict.</p>
          <div className="sg-quick-pick-grid">
            {suggestions.map((p) => (
              <button key={p.id} type="button" className="sg-quick-pick-item" onClick={() => onToggleCompare(p.id)}>
                <img src={p.image} alt={p.shortName} />
                <div>
                  <b>{p.shortName}</b>
                  <span>{formatINR(p.price)} • ⭐ {p.rating}</span>
                </div>
                <IconPlus size={16} />
              </button>
            ))}
          </div>
        </div>
      ) : (
        <>
          {winnerId && (
            <div className="sg-ai-verdict-banner">
              <div className="sg-avb-icon"><IconAward size={22} /></div>
              <div>
                <small>SHOPGENIE AI VERDICT</small>
                <h3>
                  {items.find((i) => i.id === winnerId)?.shortName} wins on Overall Spec-to-Price Value
                </h3>
                <p>{items.find((i) => i.id === winnerId)?.whyBest?.[0]}</p>
              </div>
              <button
                type="button"
                className="sg-btn-primary"
                onClick={() => onAddToCart(items.find((i) => i.id === winnerId))}
              >
                <IconShoppingBag size={15} /> Add Winner to Cart
              </button>
            </div>
          )}

          <div className="sg-compare-table-wrap">
            <table className="sg-compare-table">
              <thead>
                <tr>
                  <th className="sg-compare-metric-col">Comparison Metric</th>
                  {items.map((item) => (
                    <th key={item.id} className={item.id === winnerId ? 'is-winner-col' : ''}>
                      <div className="sg-compare-head-card">
                        <button
                          type="button"
                          className="sg-compare-remove"
                          onClick={() => onToggleCompare(item.id)}
                          title="Remove"
                        >
                          <IconX size={14} />
                        </button>
                        {item.id === winnerId && (
                          <span className="sg-winner-tag"><IconSparkles size={11} /> AI WINNER</span>
                        )}
                        <img src={item.image} alt={item.shortName} onClick={() => onSelectProduct(item)} />
                        <small>{item.brand} • {item.category}</small>
                        <h4 onClick={() => onSelectProduct(item)}>{item.shortName}</h4>
                      </div>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td><b>Lowest Live Price</b></td>
                  {items.map((item) => (
                    <td key={item.id} className={item.price === lowestPrice ? 'is-best-cell' : ''}>
                      <strong className="sg-cmp-price">{formatINR(item.price)}</strong>
                      {item.price === lowestPrice && <span className="sg-cell-win">Cheapest</span>}
                    </td>
                  ))}
                </tr>
                <tr>
                  <td><b>Discount vs MRP</b></td>
                  {items.map((item) => {
                    const disc = getDiscountPct(item.price, item.oldPrice);
                    return (
                      <td key={item.id} className={disc === highestDiscount ? 'is-best-cell' : ''}>
                        <b>{disc}% OFF</b> <small>(MRP {formatINR(item.oldPrice)})</small>
                      </td>
                    );
                  })}
                </tr>
                <tr>
                  <td><b>Verified Rating</b></td>
                  {items.map((item) => (
                    <td key={item.id} className={item.rating === highestRating ? 'is-best-cell' : ''}>
                      <span className="sg-rating-pill"><IconStar size={12} /> {item.rating}</span>
                      <small> ({item.reviews?.toLocaleString('en-IN')})</small>
                    </td>
                  ))}
                </tr>
                <tr>
                  <td><b>Best Store & Delivery</b></td>
                  {items.map((item) => {
                    const best = getBestStore(item);
                    return (
                      <td key={item.id}>
                        <b>{best.store}</b>
                        <div className="sg-muted-sm">{best.delivery}</div>
                      </td>
                    );
                  })}
                </tr>
                <tr>
                  <td><b>AI Buy Signal</b></td>
                  {items.map((item) => (
                    <td key={item.id}>
                      <span className="sg-badge-emerald">{item.buySignal?.action || 'BUY NOW'}</span>
                      <div className="sg-muted-sm">{item.buySignal?.note}</div>
                    </td>
                  ))}
                </tr>
                <tr>
                  <td><b>Key Specifications</b></td>
                  {items.map((item) => (
                    <td key={item.id}>
                      <ul className="sg-cmp-specs">
                        {Object.entries(item.specs || {}).slice(0, 4).map(([k, v]) => (
                          <li key={k}><span>{k}:</span> <b>{v}</b></li>
                        ))}
                      </ul>
                    </td>
                  ))}
                </tr>
                <tr>
                  <td><b>AI Highlight</b></td>
                  {items.map((item) => (
                    <td key={item.id}>{item.whyBest?.[0]}</td>
                  ))}
                </tr>
                <tr>
                  <td><b>Quick Action</b></td>
                  {items.map((item) => (
                    <td key={item.id}>
                      <button
                        type="button"
                        className="sg-btn-primary sg-btn-full"
                        disabled={!item.inStock}
                        onClick={() => onAddToCart(item)}
                      >
                        <IconShoppingBag size={14} /> {item.inStock ? 'Add to Cart' : 'Out of Stock'}
                      </button>
                    </td>
                  ))}
                </tr>
              </tbody>
            </table>
          </div>

          {items.length < 3 && (
            <div className="sg-add-more-bar">
              <h4>Add another product to compare ({3 - items.length} slot{3 - items.length > 1 ? 's' : ''} left)</h4>
              <div className="sg-quick-pick-grid">
                {suggestions.slice(0, 3).map((p) => (
                  <button key={p.id} type="button" className="sg-quick-pick-item" onClick={() => onToggleCompare(p.id)}>
                    <img src={p.image} alt={p.shortName} />
                    <div>
                      <b>{p.shortName}</b>
                      <span>{formatINR(p.price)}</span>
                    </div>
                    <IconPlus size={16} />
                  </button>
                ))}
              </div>
            </div>
          )}
        </>
      )}
    </section>
  );
}
