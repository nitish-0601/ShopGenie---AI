import { useState } from 'react';
import { formatINR } from '../engine/aiEngine';
import { IconTrendingDown, IconSparkles } from './Icons';

const LABELS = ['30d ago', '25d ago', '21d ago', '16d ago', '12d ago', '8d ago', '4d ago', 'Today'];

export default function PriceChart({ history = [], buySignal }) {
  const [hoverIdx, setHoverIdx] = useState(null);

  if (!history || history.length < 2) return null;

  const width = 460;
  const height = 148;
  const padX = 20;
  const padY = 20;

  const min = Math.min(...history);
  const max = Math.max(...history);
  const span = Math.max(1, max - min);

  const points = history.map((val, i) => {
    const x = padX + (i / (history.length - 1)) * (width - padX * 2);
    const y = padY + (1 - (val - min) / span) * (height - padY * 2);
    return { x, y, val, label: LABELS[i] || `Day ${i + 1}` };
  });

  const polyline = points.map((p) => `${p.x},${p.y}`).join(' ');
  const areaPath = `M ${points[0].x} ${height - padY} L ${points.map((p) => `${p.x} ${p.y}`).join(' L ')} L ${points[points.length - 1].x} ${height - padY} Z`;

  const active = hoverIdx !== null ? points[hoverIdx] : points[points.length - 1];
  const dropFromHigh = max - history[history.length - 1];

  return (
    <div className="sg-chart-card">
      <div className="sg-chart-head">
        <div>
          <div className="sg-chart-title">
            <IconTrendingDown size={16} />
            <span>30-Day Price Telemetry</span>
          </div>
          <p className="sg-chart-sub">
            {active.label}: <strong>{formatINR(active.val)}</strong>
            {dropFromHigh > 0 && <span className="sg-chart-delta"> • Down {formatINR(dropFromHigh)} from peak</span>}
          </p>
        </div>
        {buySignal && (
          <span className={`sg-buy-signal ${buySignal.action.includes('BUY') ? 'buy' : 'watch'}`}>
            <IconSparkles size={13} />
            {buySignal.action} ({buySignal.confidence}%)
          </span>
        )}
      </div>

      <div className="sg-chart-svg-wrap">
        <svg viewBox={`0 0 ${width} ${height}`} className="sg-chart-svg" role="img" aria-label="30-day price history chart">
          <defs>
            <linearGradient id="sgAreaGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="var(--brand)" stopOpacity="0.28" />
              <stop offset="100%" stopColor="var(--brand)" stopOpacity="0.01" />
            </linearGradient>
          </defs>

          {[0.25, 0.5, 0.75].map((ratio) => {
            const y = padY + ratio * (height - padY * 2);
            return <line key={ratio} x1={padX} y1={y} x2={width - padX} y2={y} className="sg-chart-grid" />;
          })}

          <path d={areaPath} fill="url(#sgAreaGrad)" />
          <polyline points={polyline} fill="none" stroke="var(--brand)" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />

          {points.map((p, idx) => {
            const isHighlighted = hoverIdx === idx || (hoverIdx === null && idx === points.length - 1);
            return (
              <g key={idx} onMouseEnter={() => setHoverIdx(idx)} onMouseLeave={() => setHoverIdx(null)} style={{ cursor: 'pointer' }}>
                <circle cx={p.x} cy={p.y} r="14" fill="transparent" />
                <circle
                  cx={p.x}
                  cy={p.y}
                  r={isHighlighted ? 5.5 : 3.2}
                  fill={isHighlighted ? 'var(--brand)' : 'var(--surface)'}
                  stroke="var(--brand)"
                  strokeWidth="2"
                />
              </g>
            );
          })}
        </svg>
      </div>

      <div className="sg-chart-foot">
        <span>30d High: <b>{formatINR(max)}</b></span>
        <span>30d Low: <b className="text-emerald">{formatINR(min)}</b></span>
        {buySignal?.note && <span className="sg-chart-note">{buySignal.note}</span>}
      </div>
    </div>
  );
}
