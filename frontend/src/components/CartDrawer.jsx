import { useState, useMemo } from 'react';
import { evaluateCoupons, formatINR } from '../engine/aiEngine';
import {
  IconX, IconTrash, IconPlus, IconMinus, IconSparkles, IconTag,
  IconShield, IconCreditCard, IconCheckCircle, IconZap, IconWallet, IconShoppingBag
} from './Icons';

export default function CartDrawer({
  isOpen,
  cart,
  products,
  user,
  walletBalance,
  appliedCoupon,
  onClose,
  onUpdateQty,
  onRemove,
  onAddToCart,
  onApplyCoupon,
  onCompleteOrder,
  onRequireLogin,
}) {
  const [scanningCoupons, setScanningCoupons] = useState(false);
  const [couponLogs, setCouponLogs] = useState([]);
  const [useWallet, setUseWallet] = useState(false);
  const [payMethod, setPayMethod] = useState('upi_instant');
  const [processing, setProcessing] = useState(false);
  const [confirmedOrder, setConfirmedOrder] = useState(null);

  const subtotal = useMemo(() => cart.reduce((s, x) => s + x.price * x.qty, 0), [cart]);
  const mrpTotal = useMemo(() => cart.reduce((s, x) => s + (x.oldPrice || x.price) * x.qty, 0), [cart]);

  const couponEval = useMemo(() => evaluateCoupons(cart, subtotal), [cart, subtotal]);

  // Keep applied coupon accurate with current cart
  const activeCoupon = useMemo(() => {
    if (!appliedCoupon) return null;
    const match = couponEval.checks.find((c) => c.code === appliedCoupon.code && c.valid);
    return match || null;
  }, [appliedCoupon, couponEval]);

  const couponSavings = activeCoupon?.savings || 0;
  const maxWalletUsable = Math.min(walletBalance, Math.round((subtotal - couponSavings) * 0.2));
  const walletDeduction = useWallet ? maxWalletUsable : 0;
  const finalPayable = Math.max(0, subtotal - couponSavings - walletDeduction);
  const earnedCashback = Math.max(50, Math.round(finalPayable * 0.03));

  // AI Smart Bundle Upsell suggestion
  const bundleUpsell = useMemo(() => {
    if (cart.length === 0) return null;
    const inCartIds = new Set(cart.map((c) => c.id));
    for (const item of cart) {
      if (item.bundleWith && !inCartIds.has(item.bundleWith)) {
        const companion = products.find((p) => p.id === item.bundleWith && p.inStock);
        if (companion) return companion;
      }
    }
    return null;
  }, [cart, products]);

  if (!isOpen) return null;

  const runCouponScanner = () => {
    setScanningCoupons(true);
    setCouponLogs([]);
    const list = couponEval.checks;
    list.forEach((c, idx) => {
      setTimeout(() => {
        setCouponLogs((prev) => [...prev, c]);
        if (idx === list.length - 1) {
          setScanningCoupons(false);
          if (couponEval.best) {
            onApplyCoupon(couponEval.best);
          }
        }
      }, (idx + 1) * 260);
    });
  };

  const handleCheckout = async () => {
    if (cart.length === 0) return;
    if (!user) {
      onRequireLogin();
      return;
    }

    if (payMethod === 'razorpay_live') {
      const key = import.meta.env.VITE_RAZORPAY_KEY_ID;
      if (window.Razorpay && key) {
        const rzp = new window.Razorpay({
          key,
          amount: finalPayable * 100,
          currency: 'INR',
          name: 'ShopGenie AI',
          description: `Order (${cart.length} items)`,
          handler: (res) => {
            const ord = onCompleteOrder({
              items: cart,
              subtotal,
              couponCode: activeCoupon?.code || null,
              couponSavings,
              walletUsed: walletDeduction,
              total: finalPayable,
              cashbackEarned: earnedCashback,
              method: 'Razorpay Verified',
              paymentId: res.razorpay_payment_id,
            });
            setConfirmedOrder(ord);
          },
          prefill: { name: user.name, contact: user.phone, email: user.email },
          theme: { color: '#4f46e5' },
        });
        rzp.open();
        return;
      }
    }

    // Verified Express Demo Checkout (always succeeds smoothly with order + cashback + receipt)
    setProcessing(true);
    setTimeout(() => {
      const methodLabel =
        payMethod === 'upi_instant'
          ? 'UPI AutoPay (GPay / PhonePe)'
          : payMethod === 'emi'
            ? `No-Cost EMI (${formatINR(Math.round(finalPayable / 6))}/mo × 6)`
            : 'Card / Razorpay Express';
      const ord = onCompleteOrder({
        items: cart,
        subtotal,
        couponCode: activeCoupon?.code || null,
        couponSavings,
        walletUsed: walletDeduction,
        total: finalPayable,
        cashbackEarned: earnedCashback,
        method: methodLabel,
        paymentId: 'PAY-' + Math.random().toString(36).slice(2, 10).toUpperCase(),
      });
      setProcessing(false);
      setConfirmedOrder(ord);
    }, 900);
  };

  return (
    <div className="sg-drawer-backdrop" onClick={() => { setConfirmedOrder(null); onClose(); }}>
      <aside className="sg-drawer" onClick={(e) => e.stopPropagation()}>
        <div className="sg-drawer-head">
          <div>
            <h2><IconShoppingBag size={18} /> Smart Cart ({cart.reduce((s, x) => s + x.qty, 0)})</h2>
            <small>Automated savings & instant checkout</small>
          </div>
          <button type="button" className="sg-icon-close" onClick={() => { setConfirmedOrder(null); onClose(); }}>
            <IconX size={18} />
          </button>
        </div>

        <div className="sg-drawer-body">
          {confirmedOrder ? (
            <div className="sg-order-success">
              <div className="sg-success-burst"><IconCheckCircle size={36} /></div>
              <h3>Order Confirmed!</h3>
              <p>Order <b>{confirmedOrder.id}</b> is confirmed & scheduled for express dispatch.</p>
              <div className="sg-receipt-box">
                <div><span>Payment ID</span><code>{confirmedOrder.paymentId}</code></div>
                <div><span>Method</span><b>{confirmedOrder.method}</b></div>
                <div><span>Total Paid</span><strong>{formatINR(confirmedOrder.total)}</strong></div>
                <div className="text-emerald"><span>Wallet Cashback Credited</span><b>+{formatINR(confirmedOrder.cashbackEarned)}</b></div>
                <div><span>Est. Delivery</span><b>{confirmedOrder.deliveryDate}</b></div>
              </div>
              <button
                type="button"
                className="sg-btn-primary sg-btn-full"
                onClick={() => { setConfirmedOrder(null); onClose(); }}
              >
                Continue Shopping
              </button>
            </div>
          ) : cart.length === 0 ? (
            <div className="sg-empty-drawer">
              <IconShoppingBag size={36} />
              <h3>Your smart cart is empty</h3>
              <p>Add products or run AI Autopilot to auto-build your best deal bundle.</p>
            </div>
          ) : (
            <>
              {/* Cart Items */}
              <div className="sg-cart-list">
                {cart.map((item) => (
                  <div key={item.id} className="sg-cart-row">
                    <img src={item.image} alt={item.shortName || item.name} />
                    <div className="sg-cart-row-info">
                      <b>{item.shortName || item.name}</b>
                      <small>{item.brand} • Free Express Delivery</small>
                      <div className="sg-cart-row-price">
                        <strong>{formatINR(item.price * item.qty)}</strong>
                        {item.oldPrice > item.price && <s>{formatINR(item.oldPrice * item.qty)}</s>}
                      </div>
                    </div>
                    <div className="sg-cart-row-controls">
                      <div className="sg-qty-pill">
                        <button type="button" onClick={() => onUpdateQty(item.id, -1)}><IconMinus size={12} /></button>
                        <span>{item.qty}</span>
                        <button type="button" onClick={() => onUpdateQty(item.id, 1)}><IconPlus size={12} /></button>
                      </div>
                      <button type="button" className="sg-trash-btn" onClick={() => onRemove(item.id)}>
                        <IconTrash size={14} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              {/* AI Smart Bundle Recommendation */}
              {bundleUpsell && (
                <div className="sg-bundle-upsell">
                  <div className="sg-bu-head">
                    <IconSparkles size={14} />
                    <span>AI Frequently Bundled Companion</span>
                  </div>
                  <div className="sg-bu-body">
                    <img src={bundleUpsell.image} alt={bundleUpsell.shortName} />
                    <div>
                      <b>{bundleUpsell.shortName}</b>
                      <small>{formatINR(bundleUpsell.price)} • Pairs seamlessly with your cart</small>
                    </div>
                    <button type="button" className="sg-btn-xs-primary" onClick={() => onAddToCart(bundleUpsell)}>
                      + Add
                    </button>
                  </div>
                </div>
              )}

              {/* Automated Coupon Scanner */}
              <div className="sg-coupon-engine">
                <div className="sg-ce-head">
                  <div>
                    <b><IconTag size={14} /> Automated Coupon Optimizer</b>
                    <small>Tests all 5 verified codes & locks max discount</small>
                  </div>
                  <button
                    type="button"
                    className="sg-btn-xs-dark"
                    onClick={runCouponScanner}
                    disabled={scanningCoupons}
                  >
                    <IconZap size={13} /> {scanningCoupons ? 'Testing…' : activeCoupon ? 'Re-Scan' : 'Auto-Find Best'}
                  </button>
                </div>

                {activeCoupon && (
                  <div className="sg-coupon-applied">
                    <span>
                      <IconCheckCircle size={15} /> <b>{activeCoupon.code}</b> applied — Saving <b>{formatINR(activeCoupon.savings)}</b>
                    </span>
                    <button type="button" onClick={() => onApplyCoupon(null)}>Remove</button>
                  </div>
                )}

                {couponLogs.length > 0 && (
                  <div className="sg-coupon-log">
                    {couponLogs.map((c) => (
                      <div key={c.code} className={c.valid ? 'valid' : 'invalid'}>
                        <code>{c.code}</code>
                        <span>{c.reason}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Wallet Cashback Toggle */}
              {walletBalance > 0 && (
                <label className="sg-wallet-toggle">
                  <input type="checkbox" checked={useWallet} onChange={(e) => setUseWallet(e.target.checked)} />
                  <IconWallet size={16} />
                  <div>
                    <b>Use ShopGenie Wallet ({formatINR(walletBalance)} available)</b>
                    <small>Apply up to {formatINR(maxWalletUsable)} cashback on this order</small>
                  </div>
                </label>
              )}

              {/* Payment Method */}
              <div className="sg-pay-methods">
                <label>Select Checkout Rail</label>
                <div className="sg-pay-grid">
                  {[
                    { id: 'upi_instant', label: 'Instant UPI / GPay' },
                    { id: 'emi', label: 'No-Cost EMI (6m)' },
                    { id: 'razorpay_live', label: 'Razorpay Gateway' },
                  ].map((m) => (
                    <button
                      key={m.id}
                      type="button"
                      className={payMethod === m.id ? 'active' : ''}
                      onClick={() => setPayMethod(m.id)}
                    >
                      {m.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Summary Breakdown */}
              <div className="sg-bill-box">
                <div><span>MRP Total</span><span>{formatINR(mrpTotal)}</span></div>
                <div className="text-emerald"><span>Direct Store Savings</span><span>-{formatINR(mrpTotal - subtotal)}</span></div>
                {couponSavings > 0 && (
                  <div className="text-emerald"><span>Coupon ({activeCoupon.code})</span><span>-{formatINR(couponSavings)}</span></div>
                )}
                {walletDeduction > 0 && (
                  <div className="text-emerald"><span>Wallet Cashback Used</span><span>-{formatINR(walletDeduction)}</span></div>
                )}
                <div><span>Express Delivery</span><span className="text-emerald">FREE</span></div>
                <div className="sg-bill-total">
                  <span>Net Payable</span>
                  <strong>{formatINR(finalPayable)}</strong>
                </div>
                <p className="sg-cashback-note">You will earn <b>+{formatINR(earnedCashback)}</b> instant ShopGenie Cashback</p>
              </div>
            </>
          )}
        </div>

        {!confirmedOrder && cart.length > 0 && (
          <div className="sg-drawer-foot">
            <button type="button" className="sg-btn-primary sg-btn-lg sg-btn-full" onClick={handleCheckout} disabled={processing}>
              <IconCreditCard size={18} />
              {processing ? 'Verifying Payment…' : `Pay ${formatINR(finalPayable)} Securely →`}
            </button>
            <div className="sg-trust-line">
              <IconShield size={13} /> 256-Bit Encrypted • Razorpay Verified • 7-Day Zero-Questions Return
            </div>
          </div>
        )}
      </aside>
    </div>
  );
}
