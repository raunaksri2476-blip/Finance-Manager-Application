import React from 'react';
import { Link } from 'react-router-dom';
import { ChevronRight, Info, TrendingUp, TriangleAlert } from 'lucide-react';
import type { Insight } from '../lib/types';

const LOOK = {
  positive: { icon: TrendingUp, tone: 'text-mint bg-mint/10' },
  neutral: { icon: Info, tone: 'text-iris-soft bg-iris/10' },
  warning: { icon: TriangleAlert, tone: 'text-gold bg-gold/10' }
};

export const InsightList: React.FC<{ insights: Insight[]; here?: string }> = ({ insights, here }) => (
  <ul className="-mx-2.5 -my-1">
    {insights.map((insight) => {
      const { icon: Icon, tone } = LOOK[insight.tone];
      const linked = insight.link && insight.link !== here;
      const body = (
        <>
          <span className={`grid h-9 w-9 flex-shrink-0 place-items-center rounded-xl ${tone}`}>
            <Icon className="h-[17px] w-[17px]" strokeWidth={1.8} />
          </span>
          <span className="min-w-0 flex-1">
            <span className="block text-[13.5px] font-medium leading-snug">{insight.title}</span>
            <span className="mt-0.5 block text-[12.5px] leading-relaxed text-low">{insight.detail}</span>
          </span>
          {linked && <ChevronRight className="h-4 w-4 flex-shrink-0 text-low" />}
        </>
      );
      const look = 'flex items-center gap-3.5 rounded-xl px-2.5 py-2.5';
      return (
        <li key={insight.title}>
          {linked ? <Link to={insight.link} className={`${look} transition-colors duration-100 hover:bg-white/[0.035]`}>{body}</Link> : <div className={look}>{body}</div>}
        </li>
      );
    })}
  </ul>
);
