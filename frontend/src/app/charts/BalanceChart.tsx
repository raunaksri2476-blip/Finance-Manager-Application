import React, { memo, useMemo } from 'react';
import { formatDay } from '../lib/format';
import { useMoney } from '../lib/money';
import { AXIS_WIDTH, GridLines, HoverLayer, LABEL_HEIGHT, niceTicks, useWidth } from './core';

export interface BalancePoint {
  date: string;
  value: number;
}

const COLOR = '#8B7FF0';
const TOP = 10;
const RIGHT = 8;

export const BalanceChart: React.FC<{ points: BalancePoint[]; height?: number }> = memo(({ points, height = 230 }) => {
  const { ref, width } = useWidth();
  const money = useMoney();

  const chart = useMemo(() => {
    if (!width || points.length < 2) return null;
    const values = points.map((p) => p.value);
    const ticks = niceTicks(Math.min(...values), Math.max(...values));
    const [low, high] = [ticks[0], ticks[ticks.length - 1]];
    const bottom = height - LABEL_HEIGHT;
    const x = (i: number) => AXIS_WIDTH + (i / (points.length - 1)) * (width - AXIS_WIDTH - RIGHT);
    const y = (v: number) => TOP + (1 - (v - low) / (high - low)) * (bottom - TOP);
    const line = points.map((p, i) => `${i ? 'L' : 'M'}${x(i).toFixed(1)},${y(p.value).toFixed(1)}`).join('');
    const labels = Math.min(points.length, Math.max(2, Math.floor((width - AXIS_WIDTH) / 110)));
    return {
      ticks, x, y, line, bottom,
      area: `${line}L${x(points.length - 1).toFixed(1)},${bottom}L${x(0).toFixed(1)},${bottom}Z`,
      labelAt: Array.from({ length: labels }, (_, i) => Math.round((i / (labels - 1)) * (points.length - 1)))
    };
  }, [points, width, height]);

  return (
    <div ref={ref} className="relative" style={{ height }}>
      {chart && (
        <>
          <svg width={width} height={height} aria-hidden="true">
            <defs>
              <linearGradient id="balance-fill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" stopColor={COLOR} stopOpacity="0.22" />
                <stop offset="1" stopColor={COLOR} stopOpacity="0" />
              </linearGradient>
            </defs>
            <GridLines ticks={chart.ticks} y={chart.y} width={width} format={money.compact} />
            {/* A new key replays the reveal when the range changes. */}
            <g key={points.length} className="app-uncover">
              <path d={chart.area} fill="url(#balance-fill)" />
              <path d={chart.line} fill="none" stroke={COLOR} strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" />
            </g>
            {chart.labelAt.map((i, n) => (
              <text
                key={i}
                x={chart.x(i)}
                y={height - 6}
                fontSize="11.5"
                fill="#7F8695"
                textAnchor={n === 0 ? 'start' : n === chart.labelAt.length - 1 ? 'end' : 'middle'}
              >
                {formatDay(points[i].date)}
              </text>
            ))}
          </svg>
          <HoverLayer
            label="Balance over time"
            count={points.length}
            width={width}
            height={height}
            x={chart.x}
            mark={(i) => (
              <>
                <line x1={chart.x(i)} x2={chart.x(i)} y1={TOP} y2={chart.bottom} stroke="rgba(255,255,255,0.2)" />
                <circle cx={chart.x(i)} cy={chart.y(points[i].value)} r="5" fill={COLOR} stroke="#0D0E12" strokeWidth="2" />
              </>
            )}
            tooltip={(i) => (
              <>
                <div className="text-low">{formatDay(points[i].date)}</div>
                <div className="app-num mt-0.5 text-[14px] font-medium">{money.full(points[i].value)}</div>
              </>
            )}
          />
        </>
      )}
    </div>
  );
});
BalanceChart.displayName = 'BalanceChart';

