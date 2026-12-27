import React, { memo, useMemo } from 'react';
import { formatDay, formatMonth } from '../lib/format';
import { useMoney } from '../lib/money';
import type { FlowPoint } from '../lib/types';
import { AXIS_WIDTH, GridLines, HoverLayer, LABEL_HEIGHT, TooltipRow, niceTicks, useWidth } from './core';

export const FLOW_COLORS = { income: '#0FA47A', expenses: '#7C6FF0' };
const NAMES = { income: 'Income', expenses: 'Expenses' };
type Series = keyof typeof FLOW_COLORS;
const BOTH: Series[] = ['income', 'expenses'];

const TOP = 10;
const GAP = 2;
const MAX_BAR = 22;

export const FlowLegend: React.FC = () => (
  <div className="flex items-center gap-4 text-[12.5px] text-mid">
    {BOTH.map((s) => (
      <span key={s} className="inline-flex items-center gap-1.5">
        <span className="h-2 w-2 rounded-full" style={{ background: FLOW_COLORS[s] }} />
        {NAMES[s]}
      </span>
    ))}
  </div>
);

/** Bars per month or per day, with one or both of income and expenses. */
export const FlowChart: React.FC<{ points: FlowPoint[]; series?: Series[]; height?: number; label: string }> = memo(
  ({ points, series = BOTH, height = 230, label }) => {
    const { ref, width } = useWidth();
    const money = useMoney();
    const daily = points[0]?.key.length === 10;
    const seriesKey = series.join();

    const chart = useMemo(() => {
      if (!width || !points.length) return null;
      const shown = seriesKey.split(',') as Series[];
      const max = Math.max(...points.flatMap((p) => shown.map((s) => p[s])));
      const ticks = niceTicks(0, max || 1);
      const high = ticks[ticks.length - 1];
      const bottom = height - LABEL_HEIGHT;
      const band = (width - AXIS_WIDTH) / points.length;
      const bar = Math.max(2, Math.min(MAX_BAR, (band * 0.62 - GAP * (shown.length - 1)) / shown.length));
      const group = bar * shown.length + GAP * (shown.length - 1);
      const center = (i: number) => AXIS_WIDTH + band * (i + 0.5);
      const y = (v: number) => TOP + (1 - v / high) * (bottom - TOP);
      const radius = Math.min(4, bar / 2);
      const bars = points.flatMap((p, i) =>
        shown.map((s, n) => {
          const h = bottom - y(p[s]);
          if (h < 0.5) return null;
          const left = center(i) - group / 2 + n * (bar + GAP);
          const r = Math.min(radius, h);
          return {
            key: `${p.key}-${s}`, i, color: FLOW_COLORS[s],
            d: `M${left},${bottom}V${bottom - h + r}Q${left},${bottom - h} ${left + r},${bottom - h}H${left + bar - r}Q${left + bar},${bottom - h} ${left + bar},${bottom - h + r}V${bottom}Z`
          };
        })
      );
      return { ticks, y, bars, band, center, bottom, labelEvery: Math.max(1, Math.ceil((daily ? 30 : 38) / band)) };
    }, [points, width, height, seriesKey, daily]);

    return (
      <div ref={ref} className="relative" style={{ height }}>
        {chart && (
          <>
            <svg width={width} height={height} aria-hidden="true">
              <GridLines ticks={chart.ticks} y={chart.y} width={width} format={money.compact} />
              <g key={`${points[0].key}-${points.length}`}>
                {chart.bars.map((b) => b && (
                  <path key={b.key} d={b.d} fill={b.color} className="app-bar" style={{ '--i': b.i } as React.CSSProperties} />
                ))}
              </g>
              {points.map((p, i) => i % chart.labelEvery === 0 && (
                <text key={p.key} x={chart.center(i)} y={height - 6} textAnchor="middle" fontSize="11.5" fill="#7F8695">
                  {daily ? Number(p.key.slice(8)) : formatMonth(p.key)}
                </text>
              ))}
            </svg>
            <HoverLayer
              label={label}
              count={points.length}
              width={width}
              height={height}
              x={chart.center}
              mark={(i) => (
                <rect x={chart.center(i) - chart.band / 2} y={TOP} width={chart.band} height={chart.bottom - TOP} rx="6" fill="rgba(255,255,255,0.045)" />
              )}
              tooltip={(i) => (
                <>
                  <div className="mb-0.5 text-low">{daily ? formatDay(points[i].key) : formatMonth(points[i].key, 'long')}</div>
                  {series.map((s) => (
                    <TooltipRow key={s} color={FLOW_COLORS[s]} label={NAMES[s]} value={money.full(points[i][s])} />
                  ))}
                  {series.length > 1 && <TooltipRow label="Net" value={money.signed(points[i].income - points[i].expenses)} />}
                </>
              )}
            />
          </>
        )}
      </div>
    );
  }
);
FlowChart.displayName = 'FlowChart';
