import React from 'react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid
} from 'recharts';
import { formatINR } from '../../utils/formatters';

export interface WealthTrendPoint {
  dateLabel: string;
  netWorth: number;
}

export interface AllocationSlice {
  name: string;
  value: number;
  percentage: number;
  color: string;
}

export interface PerformancePoint {
  period: string;
  income: number;
  expenses: number;
  net: number;
}

const formatCompactINR = (val: number) => {
  const abs = Math.abs(val);
  const sign = val < 0 ? '-' : '';
  if (abs >= 100000) return `${sign}₹${(abs / 100000).toFixed(1)}L`;
  if (abs >= 1000) return `${sign}₹${(abs / 1000).toFixed(0)}k`;
  return `${sign}₹${abs}`;
};

const TOOLTIP_STYLE = {
  backgroundColor: '#111318',
  border: '1px solid #262A33',
  borderRadius: '10px',
  color: '#F4F5F7',
  fontSize: '11.5px',
  padding: '8px 10px'
};

export const NetWorthTrendChart: React.FC<{
  data: WealthTrendPoint[];
  timeframeLabel: string;
}> = ({ data, timeframeLabel }) => {
  return (
    <div className="bg-[#0D0F12] border border-[#22252B] rounded-2xl p-5 flex flex-col justify-between">
      <div className="flex items-center justify-between gap-2 mb-4">
        <div>
          <div className="text-[11px] text-[#6E7480] font-normal">Wealth Trajectory</div>
          <h3 className="text-[15px] font-medium text-[#F4F5F7] tracking-[-0.01em] mt-0.5">
            Net Worth Trend
          </h3>
        </div>
        <span className="text-[11px] text-[#8E95A2] px-2 py-0.5 rounded-md bg-[#14171D] border border-[#22252B]">
          {timeframeLabel}
        </span>
      </div>

      <div className="h-60 w-full">
        {data.length < 2 ? (
          <div className="h-full rounded-xl border border-dashed border-[#22252B] bg-[#090A0D] flex flex-col items-center justify-center text-center px-6">
            <p className="text-xs font-medium text-[#A1A7B3]">Not enough dated history for trend line</p>
            <p className="text-[11px] text-[#646A76] mt-1 max-w-xs">
              Record transactions across multiple dates in this timeframe to plot your real net worth trajectory.
            </p>
          </div>
        ) : (
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={data} margin={{ top: 8, right: 8, left: -12, bottom: 0 }}>
              <defs>
                <linearGradient id="vynqroNetWorthFill" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#8B85B8" stopOpacity={0.18} />
                  <stop offset="100%" stopColor="#8B85B8" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid stroke="#1A1D23" strokeDasharray="3 3" vertical={false} />
              <XAxis
                dataKey="dateLabel"
                stroke="#5F6672"
                fontSize={10}
                tickLine={false}
                axisLine={false}
              />
              <YAxis
                stroke="#5F6672"
                fontSize={10}
                tickLine={false}
                axisLine={false}
                tickFormatter={formatCompactINR}
              />
              <Tooltip
                contentStyle={TOOLTIP_STYLE}
                labelStyle={{ color: '#8E95A2', marginBottom: 4, fontSize: 10.5 }}
                formatter={(val: any) => [formatINR(Number(val)), 'Net Worth']}
              />
              <Area
                type="monotone"
                dataKey="netWorth"
                stroke="#94A3B8"
                strokeWidth={1.6}
                fill="url(#vynqroNetWorthFill)"
                dot={{ r: 2.5, fill: '#0D0F12', stroke: '#94A3B8', strokeWidth: 1.5 }}
                activeDot={{ r: 4, fill: '#F4F5F7', stroke: '#8B85B8', strokeWidth: 1.5 }}
                isAnimationActive={false}
              />
            </AreaChart>
          </ResponsiveContainer>
        )}
      </div>
    </div>
  );
};

export const PortfolioAllocationChart: React.FC<{
  data: AllocationSlice[];
  totalValue: number;
}> = ({ data, totalValue }) => {
  return (
    <div className="bg-[#0D0F12] border border-[#22252B] rounded-2xl p-5 flex flex-col justify-between">
      <div className="mb-3">
        <div className="text-[11px] text-[#6E7480] font-normal">Asset Distribution</div>
        <h3 className="text-[15px] font-medium text-[#F4F5F7] tracking-[-0.01em] mt-0.5">
          Portfolio Allocation
        </h3>
      </div>

      {data.length === 0 ? (
        <div className="h-60 rounded-xl border border-dashed border-[#22252B] bg-[#090A0D] flex flex-col items-center justify-center text-center px-4">
          <p className="text-xs font-medium text-[#A1A7B3]">No account balances yet</p>
          <p className="text-[11px] text-[#646A76] mt-1">
            Add an account to view portfolio allocation across asset classes.
          </p>
        </div>
      ) : (
        <>
          <div className="h-44 relative flex items-center justify-center">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={data}
                  innerRadius={56}
                  outerRadius={74}
                  paddingAngle={2.5}
                  dataKey="value"
                  isAnimationActive={false}
                >
                  {data.map((entry) => (
                    <Cell key={entry.name} fill={entry.color} stroke="#0D0F12" strokeWidth={2} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={TOOLTIP_STYLE}
                  formatter={(val: any) => [formatINR(Number(val)), 'Balance']}
                />
              </PieChart>
            </ResponsiveContainer>
            <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
              <span className="text-[10px] text-[#6E7480] uppercase tracking-wider">Total</span>
              <span className="text-[13px] font-semibold text-[#F4F5F7] font-financial mt-0.5">
                {formatCompactINR(totalValue)}
              </span>
            </div>
          </div>

          <div className="space-y-2 pt-3 border-t border-[#1A1D23]">
            {data.map((item) => (
              <div key={item.name} className="flex items-center justify-between text-[11.5px]">
                <div className="flex items-center gap-2 min-w-0">
                  <span
                    className="w-2 h-2 rounded-full flex-shrink-0"
                    style={{ backgroundColor: item.color }}
                  />
                  <span className="text-[#D1D5DB] truncate">{item.name}</span>
                </div>
                <div className="flex items-center gap-3 font-financial flex-shrink-0">
                  <span className="text-[#8E95A2]">{formatINR(item.value)}</span>
                  <span className="text-[#F4F5F7] font-medium w-9 text-right">
                    {item.percentage.toFixed(0)}%
                  </span>
                </div>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
};

export const PortfolioPerformanceChart: React.FC<{
  data: PerformancePoint[];
  timeframeLabel: string;
}> = ({ data, timeframeLabel }) => {
  return (
    <div className="bg-[#0D0F12] border border-[#22252B] rounded-2xl p-5 flex flex-col justify-between">
      <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
        <div>
          <div className="text-[11px] text-[#6E7480] font-normal">Cashflow Activity</div>
          <h3 className="text-[15px] font-medium text-[#F4F5F7] tracking-[-0.01em] mt-0.5">
            Portfolio Performance
          </h3>
        </div>
        <div className="flex items-center gap-4 text-[11px] text-[#8E95A2]">
          <span className="flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-[#34D399]" /> Inflow
          </span>
          <span className="flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-[#E06C75]" /> Outflow
          </span>
          <span className="hidden sm:inline text-[#5F6672]">· {timeframeLabel}</span>
        </div>
      </div>

      <div className="h-56 w-full">
        {data.length === 0 ? (
          <div className="h-full rounded-xl border border-dashed border-[#22252B] bg-[#090A0D] flex flex-col items-center justify-center text-center px-6">
            <p className="text-xs font-medium text-[#A1A7B3]">No performance activity recorded</p>
            <p className="text-[11px] text-[#646A76] mt-1 max-w-xs">
              Add income or expense transactions to compare inflows and outflows for this period.
            </p>
          </div>
        ) : (
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data} margin={{ top: 8, right: 8, left: -12, bottom: 0 }} barGap={4}>
              <CartesianGrid stroke="#1A1D23" strokeDasharray="3 3" vertical={false} />
              <XAxis
                dataKey="period"
                stroke="#5F6672"
                fontSize={10}
                tickLine={false}
                axisLine={false}
              />
              <YAxis
                stroke="#5F6672"
                fontSize={10}
                tickLine={false}
                axisLine={false}
                tickFormatter={formatCompactINR}
              />
              <Tooltip
                cursor={{ fill: 'rgba(255,255,255,0.03)' }}
                contentStyle={TOOLTIP_STYLE}
                labelStyle={{ color: '#8E95A2', marginBottom: 4, fontSize: 10.5 }}
                formatter={(val: any, name: any) => [formatINR(Number(val)), name]}
              />
              <Bar
                dataKey="income"
                name="Inflow"
                fill="#34D399"
                fillOpacity={0.78}
                radius={[4, 4, 0, 0]}
                maxBarSize={18}
                isAnimationActive={false}
              />
              <Bar
                dataKey="expenses"
                name="Outflow"
                fill="#E06C75"
                fillOpacity={0.72}
                radius={[4, 4, 0, 0]}
                maxBarSize={18}
                isAnimationActive={false}
              />
            </BarChart>
          </ResponsiveContainer>
        )}
      </div>
    </div>
  );
};
