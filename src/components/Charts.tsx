import { useState } from 'react';
import {
  type CashFlowPoint,
  type ExpenseCategory,
  type ExpenseCategoryId,
  formatCurrency,
} from '../data/folioData';

interface BalanceLineChartProps {
  data: { label: string; value: number }[];
  height?: number;
}

export function BalanceLineChart({ data, height = 74 }: BalanceLineChartProps) {
  const [activeIdx, setActiveIdx] = useState<number | null>(null);
  const width = 280;
  const padX = 8;
  const padY = 10;
  const values = data.map((d) => d.value);
  const min = Math.min(...values) - 300;
  const max = Math.max(...values) + 300;

  const points = data.map((d, i) => {
    const x = padX + (i / (data.length - 1)) * (width - padX * 2);
    const y = padY + (1 - (d.value - min) / (max - min)) * (height - padY * 2);
    return { ...d, x, y };
  });

  const linePath = points
    .map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`)
    .join(' ');
  const areaPath = `${linePath} L ${points[points.length - 1].x.toFixed(1)} ${height} L ${points[0].x.toFixed(1)} ${height} Z`;

  return (
    <div style={{ position: 'relative', width: '100%' }}>
      <svg
        viewBox={`0 0 ${width} ${height}`}
        style={{ width: '100%', height: 'auto', overflow: 'visible' }}
        role="img"
        aria-label="Sample balance trend rising from $21,520.50 to $24,680.50"
      >
        <defs>
          <linearGradient id="ff-bal-grad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#7091E6" stopOpacity="0.34" />
            <stop offset="100%" stopColor="#EDE8F5" stopOpacity="0.02" />
          </linearGradient>
        </defs>
        <path d={areaPath} fill="url(#ff-bal-grad)" />
        <path
          d={linePath}
          fill="none"
          stroke="#3D52A0"
          strokeWidth="2.6"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="draw-line"
        />
        {points.map((pt, i) => (
          <g key={pt.label}>
            <circle
              cx={pt.x}
              cy={pt.y}
              r={activeIdx === i ? 5.5 : 3.4}
              fill={activeIdx === i ? '#7091E6' : '#EDE8F5'}
              stroke="#3D52A0"
              strokeWidth="2"
              tabIndex={0}
              role="button"
              aria-label={`${pt.label}: ${formatCurrency(pt.value)}`}
              style={{ cursor: 'pointer', transition: 'r 160ms ease' }}
              onMouseEnter={() => setActiveIdx(i)}
              onMouseLeave={() => setActiveIdx(null)}
              onFocus={() => setActiveIdx(i)}
              onBlur={() => setActiveIdx(null)}
            />
          </g>
        ))}
      </svg>
      {activeIdx !== null && (
        <div
          className="chart-tooltip tabular"
          style={{
            left: `${(points[activeIdx].x / width) * 100}%`,
            top: `${(points[activeIdx].y / height) * 100 - 12}%`,
          }}
        >
          {points[activeIdx].label}: {formatCurrency(points[activeIdx].value)}
        </div>
      )}
    </div>
  );
}

export function Sparkline({ values }: { values: number[] }) {
  const w = 130;
  const h = 40;
  const min = Math.min(...values) - 100;
  const max = Math.max(...values) + 100;
  const path = values
    .map((v, i) => {
      const x = (i / (values.length - 1)) * (w - 8) + 4;
      const y = h - 6 - ((v - min) / (max - min)) * (h - 12);
      return `${i === 0 ? 'M' : 'L'} ${x.toFixed(1)} ${y.toFixed(1)}`;
    })
    .join(' ');
  return (
    <svg
      viewBox={`0 0 ${w} ${h}`}
      style={{ width: '100%', maxWidth: 150, height: 'auto' }}
      aria-hidden="true"
    >
      <path
        d={path}
        fill="none"
        stroke="#7091E6"
        strokeWidth="2.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

interface CashFlowBarChartProps {
  points: CashFlowPoint[];
  compact?: boolean;
  summary: string;
}

export function CashFlowBarChart({ points, compact = false, summary }: CashFlowBarChartProps) {
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);
  const maxVal = Math.max(...points.map((p) => Math.max(p.income, p.expenses)), 1);

  return (
    <div>
      <div
        role="img"
        aria-label={summary}
        style={{
          display: 'grid',
          gridTemplateColumns: `repeat(${points.length}, minmax(0, 1fr))`,
          gap: compact ? 8 : 14,
          alignItems: 'end',
          height: compact ? 132 : 186,
          paddingTop: 28,
          position: 'relative',
        }}
      >
        {/* Subtle horizontal baseline grid */}
        <div
          aria-hidden="true"
          style={{
            position: 'absolute',
            inset: '28px 0 26px 0',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            pointerEvents: 'none',
          }}
        >
          {[0, 1, 2].map((l) => (
            <div
              key={l}
              style={{
                width: '100%',
                borderTop: '1px dashed rgba(61, 82, 160, 0.14)',
              }}
            />
          ))}
        </div>

        {points.map((pt, idx) => {
          const inPct = Math.max((pt.income / maxVal) * 100, 10);
          const outPct = Math.max((pt.expenses / maxVal) * 100, 10);
          const isActive = hoveredIdx === idx;
          return (
            <div
              key={pt.label}
              tabIndex={0}
              role="button"
              aria-label={`${pt.label}: Income ${formatCurrency(pt.income, false)}, Expenses ${formatCurrency(pt.expenses, false)}, Net ${pt.net >= 0 ? '+' : '-'}${formatCurrency(Math.abs(pt.net), false)}`}
              onMouseEnter={() => setHoveredIdx(idx)}
              onMouseLeave={() => setHoveredIdx(null)}
              onFocus={() => setHoveredIdx(idx)}
              onBlur={() => setHoveredIdx(null)}
              style={{
                position: 'relative',
                zIndex: 2,
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: 8,
                height: '100%',
                justifyContent: 'flex-end',
                cursor: 'pointer',
                borderRadius: 10,
                padding: '0 2px',
              }}
            >
              {isActive && (
                <div
                  className="chart-tooltip tabular"
                  style={{ left: '50%', top: 0 }}
                >
                  {pt.label}: +{formatCurrency(pt.income, false)} / -{formatCurrency(pt.expenses, false)}
                </div>
              )}
              <div
                style={{
                  display: 'flex',
                  alignItems: 'flex-end',
                  justifyContent: 'center',
                  gap: compact ? 3 : 6,
                  width: '100%',
                  height: '100%',
                }}
              >
                <div
                  style={{
                    width: compact ? '38%' : '34%',
                    maxWidth: 28,
                    height: `${inPct}%`,
                    borderRadius: '8px 8px 4px 4px',
                    background: isActive ? '#3D52A0' : '#7091E6',
                    transition: 'height 320ms cubic-bezier(0.22, 1, 0.36, 1), background-color 180ms ease',
                  }}
                />
                <div
                  style={{
                    width: compact ? '38%' : '34%',
                    maxWidth: 28,
                    height: `${outPct}%`,
                    borderRadius: '8px 8px 4px 4px',
                    background: isActive ? '#8697C4' : '#ADBBDA',
                    transition: 'height 320ms cubic-bezier(0.22, 1, 0.36, 1), background-color 180ms ease',
                  }}
                />
              </div>
              <span
                className="data-label tabular"
                style={{
                  fontSize: compact ? 11 : 12.5,
                  color: isActive ? '#3D52A0' : 'rgba(61, 82, 160, 0.78)',
                }}
              >
                {pt.label}
              </span>
            </div>
          );
        })}
      </div>

      {/* Legend + textual summary for accessibility */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: 10,
          marginTop: 10,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 14, fontSize: 12.5, fontWeight: 600 }}>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
            <span
              style={{
                width: 10,
                height: 10,
                borderRadius: 3,
                background: '#7091E6',
                display: 'inline-block',
              }}
            />
            Income (+)
          </span>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
            <span
              style={{
                width: 10,
                height: 10,
                borderRadius: 3,
                background: '#ADBBDA',
                display: 'inline-block',
              }}
            />
            Expenses (−)
          </span>
        </div>
        {!compact && (
          <span className="data-label" style={{ fontSize: 12 }}>
            Focus or hover any bar for period values
          </span>
        )}
      </div>
      <p className="sr-only">{summary}</p>
    </div>
  );
}

interface ExpenseDonutChartProps {
  categories: ExpenseCategory[];
  selectedId: ExpenseCategoryId;
  onSelect: (id: ExpenseCategoryId) => void;
  size?: number;
}

export function ExpenseDonutChart({
  categories,
  selectedId,
  onSelect,
  size = 176,
}: ExpenseDonutChartProps) {
  const stroke = 22;
  const radius = (size - stroke) / 2 - 4;
  const circumference = 2 * Math.PI * radius;
  const total = categories.reduce((acc, c) => acc + c.amount, 0);
  const active = categories.find((c) => c.id === selectedId) || categories[0];

  let cumulative = 0;

  return (
    <div style={{ position: 'relative', width: size, height: size, flexShrink: 0 }}>
      <svg
        width={size}
        height={size}
        viewBox={`0 0 ${size} ${size}`}
        style={{ transform: 'rotate(-90deg)' }}
        role="img"
        aria-label={`Monthly expense donut chart totaling ${formatCurrency(total, false)}. Selected: ${active.name} at ${formatCurrency(active.amount, false)} (${active.share}%).`}
      >
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="rgba(173, 187, 218, 0.3)"
          strokeWidth={stroke}
        />
        {categories.map((cat) => {
          const frac = cat.amount / total;
          const dashLen = Math.max(frac * circumference - 4, 2);
          const dashOffset = -cumulative * circumference;
          cumulative += frac;
          const isSelected = cat.id === selectedId;
          return (
            <circle
              key={cat.id}
              cx={size / 2}
              cy={size / 2}
              r={radius}
              fill="none"
              stroke={cat.color}
              strokeWidth={isSelected ? stroke + 5 : stroke}
              strokeDasharray={`${dashLen} ${circumference}`}
              strokeDashoffset={dashOffset}
              strokeLinecap="butt"
              tabIndex={0}
              role="button"
              aria-label={`Focus ${cat.name}: ${formatCurrency(cat.amount, false)} (${cat.share}%)`}
              onClick={() => onSelect(cat.id)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  onSelect(cat.id);
                }
              }}
              style={{
                cursor: 'pointer',
                transition: 'stroke-width 240ms cubic-bezier(0.22, 1, 0.36, 1), opacity 200ms ease',
                opacity: isSelected ? 1 : 0.72,
              }}
            />
          );
        })}
      </svg>
      <div
        style={{
          position: 'absolute',
          inset: 0,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          textAlign: 'center',
          pointerEvents: 'none',
          padding: 18,
        }}
      >
        <span style={{ fontSize: 11.5, fontWeight: 700, color: 'rgba(61, 82, 160, 0.76)' }}>
          {active.name}
        </span>
        <span
          className="tabular"
          style={{
            fontFamily: 'var(--font-display)',
            fontSize: size < 130 ? 16 : 22,
            fontWeight: 800,
            color: '#3D52A0',
            lineHeight: 1.1,
            marginTop: 2,
          }}
        >
          {formatCurrency(active.amount, false)}
        </span>
        <span className="tabular" style={{ fontSize: 11.5, fontWeight: 600, color: '#3D52A0' }}>
          {active.share}% share
        </span>
      </div>
    </div>
  );
}
