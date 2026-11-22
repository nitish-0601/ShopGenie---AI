import { formatINR } from '../engine/aiEngine';
import { IconWallet, IconPackage, IconTruck, IconCheckCircle, IconShield, IconAward, IconUser } from './Icons';

export default function OrdersWalletView({ user, walletBalance, orders, onOpenLogin, onReorder }) {
  const totalSaved = orders.reduce((s, o) => s + (o.couponSavings || 0) + (o.walletUsed || 0) + Math.round((o.subtotal || 0) * 0.14), 0);

  return (
    <section className="sg-section-page">
      <div className="sg-page-hero-bar">
        <div>
          <span className="sg-pill-ai"><IconWallet size={13} /> MEMBER REWARDS & ORDER TELEMETRY</span>
          <h1>Orders & Cashback Wallet</h1>
          <p>Track live deliveries, verify payment receipts & redeem your instant ShopGenie cashback.</p>
        </div>
        {!user && (
          <button type="button" className="sg-btn-primary" onClick={onOpenLogin}>
            <IconUser size={16} /> Sign In to Sync Account
          </button>
        )}
      </div>

      {/* Wallet Card + Stats */}
      <div className="sg-wallet-hero-grid">
        <div className="sg-wallet-black-card">
          <div className="sg-wc-top">
            <span>SHOPGENIE PLATINUM WALLET</span>
            <IconAward size={20} />
          </div>
          <div className="sg-wc-bal">
            <small>Available Cashback Balance</small>
            <strong>{formatINR(walletBalance)}</strong>
          </div>
          <div className="sg-wc-foot">
            <span>{user ? `${user.name} • ${user.phone}` : 'Guest Session (Sign in to sync)'}</span>
            <span className="sg-wc-tier">3% Instant Cashback</span>
          </div>
        </div>

        <div className="sg-wallet-metrics">
          <div className="sg-kpi-card">
            <span>Total Orders</span>
            <strong>{orders.length}</strong>
            <small>100% Genuine Verified</small>
          </div>
          <div className="sg-kpi-card">
            <span>Cumulative Savings</span>
            <strong className="text-emerald">{formatINR(totalSaved + 1250)}</strong>
            <small>Coupons + Lowest Store Delta</small>
          </div>
          <div className="sg-kpi-card">
            <span>Buyer Protection</span>
            <strong>Active</strong>
            <small><IconShield size={12} /> 7-Day Instant Refund</small>
          </div>
        </div>
      </div>

      {/* Orders List */}
      <div className="sg-panel-card" style={{ marginTop: 24 }}>
        <div className="sg-panel-head">
          <h3><IconPackage size={17} /> Order History & Live Tracking ({orders.length})</h3>
        </div>

        {orders.length === 0 ? (
          <div className="sg-empty-inline">
            <IconTruck size={30} />
            <h4>No orders placed yet</h4>
            <p>Checkout any product or AI Autopilot bundle to generate a verified order receipt & earn instant wallet cashback.</p>
          </div>
        ) : (
          <div className="sg-orders-stack">
            {orders.map((ord) => (
              <div key={ord.id} className="sg-order-card">
                <div className="sg-order-top">
                  <div>
                    <span className="sg-mono-badge">{ord.id}</span>
                    <b>Placed {ord.dateLabel}</b>
                    <small>Payment: {ord.method} • Ref {ord.paymentId}</small>
                  </div>
                  <div className="sg-order-total-col">
                    <strong>{formatINR(ord.total)}</strong>
                    {ord.cashbackEarned > 0 && <span className="text-emerald">+{formatINR(ord.cashbackEarned)} cashback</span>}
                  </div>
                </div>

                {/* 4-Step Animated Shipment Progress */}
                <div className="sg-track-steps">
                  {['Order Confirmed', 'Quality Checked', 'Express Hub Dispatched', `Est. ${ord.deliveryDate}`].map((lbl, idx) => (
                    <div key={lbl} className={`sg-track-node ${idx <= 1 ? 'done' : idx === 2 ? 'current' : ''}`}>
                      <div className="sg-track-dot"><IconCheckCircle size={13} /></div>
                      <span>{lbl}</span>
                    </div>
                  ))}
                </div>

                <div className="sg-order-items-mini">
                  {ord.items.map((item) => (
                    <div key={item.id} className="sg-order-item-chip">
                      <img src={item.image} alt={item.shortName || item.name} />
                      <div>
                        <b>{item.shortName || item.name}</b>
                        <small>Qty {item.qty} × {formatINR(item.price)}</small>
                      </div>
                      <button type="button" className="sg-btn-xs-outline" onClick={() => onReorder(item)}>
                        Buy Again
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
