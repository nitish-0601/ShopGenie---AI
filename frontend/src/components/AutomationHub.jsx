import { useState } from 'react';
import { formatINR } from '../engine/aiEngine';
import { IconZap, IconBell, IconTrash, IconCheckCircle, IconClock, IconTrendingDown, IconRefresh, IconPlus } from './Icons';

export default function AutomationHub({
  products,
  automations,
  automationLogs,
  onAddAutomation,
  onDeleteAutomation,
  onSimulateMarketDrop,
  onOpenAutopilot,
}) {
  const [selectedProdId, setSelectedProdId] = useState(products[0]?.id || 1);
  const [ruleType, setRuleType] = useState('price_drop');
  const [targetPrice, setTargetPrice] = useState(Math.round((products[0]?.price || 45990) * 0.94));
  const [autoCart, setAutoCart] = useState(true);
  const [simulating, setSimulating] = useState(false);

  const selectedProduct = products.find((p) => p.id === Number(selectedProdId)) || products[0];

  const handleProductChange = (id) => {
    setSelectedProdId(Number(id));
    const p = products.find((x) => x.id === Number(id));
    if (p) {
      setTargetPrice(Math.round(p.price * 0.94));
      setRuleType(p.inStock ? 'price_drop' : 'restock');
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!selectedProduct) return;
    onAddAutomation({
      productId: selectedProduct.id,
      productName: selectedProduct.shortName || selectedProduct.name,
      type: ruleType,
      targetPrice: Number(targetPrice) || selectedProduct.price,
      currentPrice: selectedProduct.price,
      autoAddToCart: autoCart,
    });
  };

  const handleSimulate = () => {
    setSimulating(true);
    setTimeout(() => {
      onSimulateMarketDrop();
      setSimulating(false);
    }, 650);
  };

  const activeCount = automations.filter((a) => a.status === 'watching').length;
  const triggeredCount = automations.filter((a) => a.status === 'triggered').length;

  return (
    <section className="sg-section-page">
      <div className="sg-page-hero-bar">
        <div>
          <span className="sg-pill-ai"><IconZap size={13} /> AUTONOMOUS WORKFLOW ENGINE</span>
          <h1>Shopping Automation Hub</h1>
          <p>Set autonomous price-drop hunters, restock triggers & auto-cart rules. Test live market execution anytime.</p>
        </div>
        <div className="sg-hero-bar-actions">
          <button type="button" className="sg-btn-outline" onClick={onOpenAutopilot}>
            Launch AI Autopilot
          </button>
          <button type="button" className="sg-btn-primary" onClick={handleSimulate} disabled={simulating}>
            <IconRefresh size={16} className={simulating ? 'sg-spin' : ''} />
            {simulating ? 'Scanning Live Stores…' : 'Simulate Live Price Drop & Restock'}
          </button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="sg-kpi-grid">
        <div className="sg-kpi-card">
          <span>Active Watchers</span>
          <strong>{activeCount}</strong>
          <small>Polling 4+ marketplaces</small>
        </div>
        <div className="sg-kpi-card">
          <span>Rules Triggered</span>
          <strong className="text-emerald">{triggeredCount}</strong>
          <small>Executed automatically</small>
        </div>
        <div className="sg-kpi-card">
          <span>Auto-Cart Armed</span>
          <strong>{automations.filter((a) => a.autoAddToCart).length}</strong>
          <small>Zero-click cart capture</small>
        </div>
        <div className="sg-kpi-card">
          <span>Engine Latency</span>
          <strong>140ms</strong>
          <small>Real-time price telemetry</small>
        </div>
      </div>

      <div className="sg-auto-layout">
        {/* Left: Rule Creator + Active Rules */}
        <div className="sg-auto-main">
          <div className="sg-panel-card">
            <div className="sg-panel-head">
              <h3><IconPlus size={16} /> Create New Automation Rule</h3>
              <span className="sg-mini-pill">24/7 Autonomous Monitor</span>
            </div>
            <form className="sg-rule-builder" onSubmit={handleSubmit}>
              <div className="sg-field">
                <label>Select Product</label>
                <select value={selectedProdId} onChange={(e) => handleProductChange(e.target.value)}>
                  {products.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.shortName} — {formatINR(p.price)} {!p.inStock ? '(Out of Stock)' : ''}
                    </option>
                  ))}
                </select>
              </div>
              <div className="sg-field-row">
                <div className="sg-field">
                  <label>Trigger Condition</label>
                  <select value={ruleType} onChange={(e) => setRuleType(e.target.value)}>
                    <option value="price_drop">Price drops below target</option>
                    <option value="restock">Product comes back in stock</option>
                  </select>
                </div>
                <div className="sg-field">
                  <label>Target Price (₹)</label>
                  <input
                    type="number"
                    min="100"
                    value={targetPrice}
                    onChange={(e) => setTargetPrice(e.target.value)}
                    disabled={ruleType === 'restock'}
                  />
                </div>
              </div>
              <div className="sg-rule-footer">
                <label className="sg-checkbox-inline">
                  <input type="checkbox" checked={autoCart} onChange={(e) => setAutoCart(e.target.checked)} />
                  <span>Automatically add to cart + lock best coupon when triggered</span>
                </label>
                <button type="submit" className="sg-btn-primary">Arm Rule</button>
              </div>
            </form>
          </div>

          <div className="sg-panel-card">
            <div className="sg-panel-head">
              <h3><IconBell size={16} /> Active & Triggered Rules ({automations.length})</h3>
            </div>
            {automations.length === 0 ? (
              <p className="sg-muted-sm">No automation rules configured yet. Add one above!</p>
            ) : (
              <div className="sg-rules-list">
                {automations.map((rule) => {
                  const liveProd = products.find((p) => p.id === rule.productId);
                  const livePrice = liveProd?.price ?? rule.currentPrice;
                  return (
                    <div key={rule.id} className={`sg-rule-item ${rule.status}`}>
                      <div className="sg-rule-icon">
                        {rule.status === 'triggered' ? <IconCheckCircle size={18} /> : <IconTrendingDown size={18} />}
                      </div>
                      <div className="sg-rule-info">
                        <div className="sg-rule-top">
                          <b>{rule.productName}</b>
                          <span className={`sg-status-pill ${rule.status}`}>
                            {rule.status === 'triggered' ? 'TRIGGERED' : 'WATCHING'}
                          </span>
                        </div>
                        <p>
                          {rule.type === 'restock'
                            ? 'Trigger when item returns In Stock'
                            : `Target: ≤ ${formatINR(rule.targetPrice)} • Current: ${formatINR(livePrice)}`}
                          {rule.autoAddToCart && ' • Auto-Cart Armed'}
                        </p>
                        <small><IconClock size={12} /> Created {rule.createdAt} • Last poll: {rule.lastChecked}</small>
                      </div>
                      <button
                        type="button"
                        className="sg-icon-btn-danger"
                        title="Delete rule"
                        onClick={() => onDeleteAutomation(rule.id)}
                      >
                        <IconTrash size={15} />
                      </button>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* Right: Real-Time Execution Audit Log */}
        <div className="sg-panel-card sg-log-panel">
          <div className="sg-panel-head">
            <h3>Live Execution Audit Log</h3>
            <span className="sg-live-badge"><span className="sg-live-dot" /> LIVE</span>
          </div>
          <div className="sg-log-stream">
            {automationLogs.map((log) => (
              <div key={log.id} className={`sg-log-entry ${log.level}`}>
                <span className="sg-log-time">{log.time}</span>
                <div>
                  <b>{log.title}</b>
                  <p>{log.detail}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
