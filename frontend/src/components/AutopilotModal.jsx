import { useState, useEffect, useRef, useCallback } from 'react';
import { AUTOPILOT_MISSIONS } from '../data/catalog';
import { buildAutopilotPlan, formatINR } from '../engine/aiEngine';
import { IconX, IconBot, IconSparkles, IconCheckCircle, IconShoppingBag, IconZap, IconCpu, IconTag } from './Icons';

export default function AutopilotModal({ isOpen, initialGoal = '', products, onClose, onExecuteBundle }) {
  const defaultGoal = initialGoal || AUTOPILOT_MISSIONS[0].prompt;
  const [goal, setGoal] = useState(defaultGoal);
  const [running, setRunning] = useState(Boolean(initialGoal));
  const [completedStep, setCompletedStep] = useState(0);
  const [plan, setPlan] = useState(() => (initialGoal ? buildAutopilotPlan(initialGoal, products) : null));
  const timersRef = useRef([]);

  const clearTimers = useCallback(() => {
    timersRef.current.forEach(clearTimeout);
    timersRef.current = [];
  }, []);

  const scheduleSteps = useCallback(() => {
    clearTimers();
    [1, 2, 3, 4].forEach((stepNum, idx) => {
      const id = setTimeout(() => {
        setCompletedStep(stepNum);
        if (stepNum === 4) setRunning(false);
      }, (idx + 1) * 420);
      timersRef.current.push(id);
    });
  }, [clearTimers]);

  useEffect(() => {
    if (isOpen && initialGoal) {
      scheduleSteps();
    }
    return () => clearTimers();
  }, [isOpen, initialGoal, scheduleSteps, clearTimers]);

  const runAgent = (targetGoal) => {
    const g = (targetGoal || goal).trim();
    if (!g) return;
    setGoal(g);
    setRunning(true);
    setCompletedStep(0);
    setPlan(buildAutopilotPlan(g, products));
    scheduleSteps();
  };

  if (!isOpen) return null;

  return (
    <div className="sg-modal-backdrop" onClick={onClose}>
      <div className="sg-modal-shell sg-autopilot-modal" onClick={(e) => e.stopPropagation()}>
        <button type="button" className="sg-modal-close" onClick={onClose} aria-label="Close Autopilot">
          <IconX size={18} />
        </button>

        <div className="sg-ap-header">
          <div className="sg-ap-icon"><IconBot size={22} /></div>
          <div>
            <span className="sg-pill-ai"><IconCpu size={12} /> AUTONOMOUS SHOPPING AGENT v2.5</span>
            <h2>ShopGenie AI Autopilot</h2>
            <p>Give a complex multi-item goal & budget — our agent extracts intent, crawls live stores, scores specs, tests coupons & builds your optimal cart.</p>
          </div>
        </div>

        <form
          className="sg-ap-input-bar"
          onSubmit={(e) => { e.preventDefault(); runAgent(goal); }}
        >
          <input
            value={goal}
            onChange={(e) => setGoal(e.target.value)}
            placeholder='e.g. "Build a college coding setup under 50000" or "Behan ke liye gift combo under 2500"'
          />
          <button type="submit" className="sg-btn-primary" disabled={running}>
            <IconZap size={16} /> {running ? 'Running Agent...' : 'Run Autopilot'}
          </button>
        </form>

        <div className="sg-ap-missions">
          {AUTOPILOT_MISSIONS.map((m) => (
            <button
              key={m.id}
              type="button"
              className="sg-mission-chip"
              onClick={() => runAgent(m.prompt)}
            >
              <small>{m.badge}</small>
              <span>{m.label}</span>
            </button>
          ))}
        </div>

        {plan && (
          <div className="sg-ap-execution">
            {/* Live Pipeline Trace */}
            <div className="sg-ap-pipeline">
              <h4>Agent Execution Trace</h4>
              {plan.steps.map((step) => {
                const done = completedStep >= step.id;
                const active = running && completedStep === step.id - 1;
                return (
                  <div key={step.id} className={`sg-ap-step ${done ? 'done' : active ? 'active' : 'pending'}`}>
                    <div className="sg-ap-step-dot">
                      {done ? <IconCheckCircle size={16} /> : <span>{step.id}</span>}
                    </div>
                    <div className="sg-ap-step-body">
                      <div className="sg-ap-step-top">
                        <b>{step.title}</b>
                        <span className="sg-mono-badge">{done ? step.duration : active ? 'Running…' : 'Queued'}</span>
                      </div>
                      <p>{step.detail}</p>
                      {done && step.payload && (
                        <pre className="sg-json-box">{JSON.stringify(step.payload, null, 2)}</pre>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Final Output Panel */}
            {completedStep >= 4 && (
              <div className="sg-ap-result">
                <div className="sg-ap-result-head">
                  <div>
                    <span className="sg-badge-emerald"><IconSparkles size={12} /> OPTIMAL SOLUTION LOCKED</span>
                    <h3>{plan.strategyTitle}</h3>
                    <p>{plan.executiveSummary}</p>
                  </div>
                </div>

                <div className="sg-ap-items">
                  {plan.picked.map((item) => (
                    <div key={item.id} className="sg-ap-item-card">
                      <img src={item.image} alt={item.shortName} />
                      <div className="sg-ap-item-info">
                        <small>{item.brand} • {item.category}</small>
                        <b>{item.name}</b>
                        <span>⭐ {item.rating} • Lowest on ShopGenie Direct</span>
                      </div>
                      <div className="sg-ap-item-price">
                        <strong>{formatINR(item.price)}</strong>
                        <s>{formatINR(item.oldPrice)}</s>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="sg-ap-summary-bar">
                  <div className="sg-ap-totals">
                    <div>
                      <span>Bundle Subtotal</span>
                      <b>{formatINR(plan.subtotal)}</b>
                    </div>
                    {plan.bestCoupon && (
                      <div className="text-emerald">
                        <span><IconTag size={13} /> Auto-Coupon ({plan.bestCoupon.code})</span>
                        <b>-{formatINR(plan.bestCoupon.savings)}</b>
                      </div>
                    )}
                    <div className="sg-ap-final-row">
                      <span>Optimized Final Price</span>
                      <strong>{formatINR(plan.finalTotal)}</strong>
                    </div>
                    <small className="text-emerald">Total savings vs MRP: {formatINR(plan.totalSavings)}</small>
                  </div>

                  <button
                    type="button"
                    className="sg-btn-primary sg-btn-lg"
                    onClick={() => {
                      onExecuteBundle(plan.picked, plan.bestCoupon);
                      onClose();
                    }}
                  >
                    <IconShoppingBag size={18} /> Add Complete Solution to Cart & Apply {plan.bestCoupon?.code || 'Best Deal'}
                  </button>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
