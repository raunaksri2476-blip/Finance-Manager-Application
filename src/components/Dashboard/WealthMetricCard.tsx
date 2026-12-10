import React from 'react';
import { LucideIcon, TrendingUp, TrendingDown, MoreVertical } from 'lucide-react';
import { ResponsiveContainer, AreaChart, Area, Tooltip } from 'recharts';
import { formatINR } from '../../utils/formatters';

export interface SparklinePoint {
  label: string;
  value: number;
}

interface WealthMetricCardProps {
  code: string;
  title: string;
  metricLabel: string;
  amount: number;
  changePercent: number | null;
  changeNote?: string;
  positiveIsGood?: boolean;
  icon: LucideIcon;
  accentColor?: string;
  strokeColor?: string;
  sparklineData: SparklinePoint[];
  onActionClick?: () => void;
  actionTitle?: string;
}

export const WealthMetricCard: React.FC<WealthMetricCardProps> = ({
  code,
  title,
  metricLabel,
  amount,
  changePercent,
  changeNote,
  positiveIsGood = true,
  icon: Icon,
  accentColor = '#8B85B8',
  strokeColor = '#8B85B8',
  sparklineData,
  onActionClick,
  actionTitle = 'View details'
}) => {
  const formatted = formatINR(amount);
  const dotIdx = formatted.lastIndexOf('.');
  const wholePart = dotIdx !== -1 ? formatted.slice(0, dotIdx) : formatted;
  const decimalPart = dotIdx !== -1 ? formatted.slice(dotIdx) : '';

  const hasChange = changePercent !== null && !isNaN(changePercent);
  const isPositive = hasChange && changePercent >= 0;
  const isGood = positiveIsGood ? isPositive : !isPositive;

  const gradientId = `vynqro-spark-${code.replace(/[^a-zA-Z0-9]/g, '')}`;

  return (
    <div className="bg-[#0D0F12] border border-[#22252B] hover:border-[#2E333D] rounded-2xl p-4 sm:p-5 flex flex-col justify-between transition-colors duration-150 relative overflow-hidden">
      {/* Top Row: Icon + Ticker Code + Title + Menu */}
      <div className="flex items-start justify-between gap-2 mb-4">
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-9 h-9 rounded-xl bg-[#14171D] border border-[#22262E] flex items-center justify-center text-[#A1A7B3] flex-shrink-0">
            <Icon className="w-4 h-4" strokeWidth={1.75} />
          </div>
          <div className="min-w-0">
            <div className="text-[10.5px] font-medium uppercase tracking-wider text-[#6E7480] truncate">
              {code}
            </div>
            <div className="text-[13.5px] font-medium text-[#F4F5F7] truncate leading-snug">
              {title}
            </div>
          </div>
        </div>

        {onActionClick && (
          <button
            type="button"
            onClick={onActionClick}
            title={actionTitle}
            aria-label={actionTitle}
            className="w-7 h-7 rounded-lg bg-[#12151B] hover:bg-[#191D26] border border-[#22252B] text-[#767D8A] hover:text-[#F4F5F7] flex items-center justify-center transition-colors flex-shrink-0 focus:outline-none focus-visible:ring-1 focus-visible:ring-[#4B5563]"
          >
            <MoreVertical className="w-3.5 h-3.5" />
          </button>
        )}
      </div>

      {/* Middle Value Block with subtle left vertical accent bar (Quantix reference style) */}
      <div className="relative pl-3 mb-3">
        <span
          className="absolute left-0 top-1 bottom-1 w-[2px] rounded-full"
          style={{ backgroundColor: accentColor }}
          aria-hidden="true"
        />
        <div className="text-[11px] text-[#6E7480] font-normal mb-1">{metricLabel}</div>
        <div className="text-[22px] sm:text-[25px] font-semibold tracking-[-0.03em] leading-none font-financial text-[#F4F5F7] truncate">
          <span>{wholePart}</span>
          {decimalPart && <span className="text-[#5F6672] font-normal text-[18px]">{decimalPart}</span>}
        </div>
      </div>

      {/* Change Pill Row */}
      <div className="flex items-center gap-2 mb-3 min-h-[24px]">
        {hasChange ? (
          <>
            <span
              className={`w-6 h-6 rounded-full flex items-center justify-center border ${
                isGood
                  ? 'bg-emerald-500/10 border-emerald-500/20 text-[#34D399]'
                  : 'bg-rose-500/10 border-rose-500/20 text-[#F87171]'
              }`}
            >
              {isPositive ? (
                <TrendingUp className="w-3 h-3" strokeWidth={2} />
              ) : (
                <TrendingDown className="w-3 h-3" strokeWidth={2} />
              )}
            </span>
            <span
              className={`text-[11px] font-medium px-2 py-0.5 rounded-full border font-financial ${
                isGood
                  ? 'bg-emerald-500/10 border-emerald-500/20 text-[#34D399]'
                  : 'bg-rose-500/10 border-rose-500/20 text-[#F87171]'
              }`}
            >
              {isPositive ? `+${changePercent.toFixed(2)}%` : `${changePercent.toFixed(2)}%`}
            </span>
          </>
        ) : (
          <span className="text-[11px] text-[#6E7480] font-normal">
            {changeNote || 'No period change'}
          </span>
        )}
        {hasChange && changeNote && (
          <span className="text-[10.5px] text-[#646A76] truncate">{changeNote}</span>
        )}
      </div>

      {/* Compact Sparkline Area (real series only) */}
      <div className="h-[58px] w-full -mx-1">
        {sparklineData.length >= 2 ? (
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={sparklineData} margin={{ top: 6, right: 4, left: 4, bottom: 2 }}>
              <defs>
                <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor={strokeColor} stopOpacity={0.18} />
                  <stop offset="100%" stopColor={strokeColor} stopOpacity={0} />
                </linearGradient>
              </defs>
              <Tooltip
                cursor={{ stroke: '#2A2E37', strokeWidth: 1 }}
                contentStyle={{
                  backgroundColor: '#111318',
                  border: '1px solid #262A33',
                  borderRadius: '8px',
                  fontSize: '11px',
                  padding: '4px 8px',
                  color: '#F4F5F7'
                }}
                formatter={(val: any) => [formatINR(Number(val)), title]}
                labelStyle={{ color: '#8E95A2', fontSize: '10px', marginBottom: '2px' }}
              />
              <Area
                type="monotone"
                dataKey="value"
                stroke={strokeColor}
                strokeWidth={1.5}
                fill={`url(#${gradientId})`}
                dot={false}
                activeDot={{ r: 3, fill: '#F4F5F7', stroke: strokeColor, strokeWidth: 1.5 }}
                isAnimationActive={false}
              />
            </AreaChart>
          </ResponsiveContainer>
        ) : (
          <div className="h-full flex items-end pb-2 px-2">
            <div className="w-full border-b border-dashed border-[#22252B] flex items-center justify-between pb-1">
              <span className="text-[10px] text-[#565C68]">Awaiting dated activity</span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
