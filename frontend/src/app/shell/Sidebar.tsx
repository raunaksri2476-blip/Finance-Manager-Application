import React, { memo } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import { PanelLeft } from 'lucide-react';
import { VynqroLogoMark } from '../../components/Brand/Logo';
import { GLIDE } from '../lib/motion';
import { useNav } from './routes';

/** Labels fade while the panel narrows, and icons never move. */
export const Sidebar: React.FC<{ collapsed: boolean; onToggle: () => void }> = memo(({ collapsed, onToggle }) => {
  const { pathname } = useLocation();
  const nav = useNav();
  const label = `whitespace-nowrap transition-opacity duration-150 ${collapsed ? 'opacity-0' : 'opacity-100'}`;
  return (
    <aside
      className="app-chrome app-sidebar fixed inset-y-0 left-0 z-30 hidden flex-col overflow-hidden border-r border-line bg-[#0A0B0E] md:flex"
      style={{ width: collapsed ? 72 : 240 }}
    >
      <Link to="/dashboard" aria-label="VYNQRO dashboard" className="flex h-[68px] flex-shrink-0 items-center gap-3 pl-[22px]">
        <VynqroLogoMark className="h-[27px] w-[27px]" />
        <span className={`vq-display text-[16px] font-semibold tracking-[0.02em] ${label}`}>VYNQRO</span>
      </Link>
      <nav aria-label="Main" className="flex-1 space-y-1 px-3 pt-3">
        {nav.map(({ path, label: name, icon: Icon, load }) => {
          const active = pathname === path;
          return (
            <Link
              key={path}
              to={path}
              onPointerEnter={() => void load().catch(() => undefined)}
              aria-current={active ? 'page' : undefined}
              title={collapsed ? name : undefined}
              className={`relative flex h-11 items-center gap-3 rounded-xl pl-[14px] text-[14px] font-medium transition-colors duration-150 ${
                active ? 'text-hi' : 'text-mid hover:bg-white/[0.035] hover:text-hi'
              }`}
            >
              {active && (
                <motion.span
                  layoutId="nav-active"
                  transition={GLIDE}
                  className="absolute inset-0 border border-white/[0.07] bg-white/[0.065]"
                  style={{ borderRadius: 12 }}
                />
              )}
              <Icon className={`relative h-[19px] w-[19px] flex-shrink-0 transition-colors duration-150 ${active ? 'text-iris-soft' : ''}`} strokeWidth={1.8} />
              <span className={`relative ${label}`}>{name}</span>
            </Link>
          );
        })}
      </nav>
      <button
        type="button"
        onClick={onToggle}
        aria-label={collapsed ? 'Expand the menu' : 'Collapse the menu'}
        aria-expanded={!collapsed}
        className="mx-3 mb-4 flex h-11 items-center gap-3 rounded-xl pl-[14px] text-[13.5px] text-low transition-colors duration-150 hover:bg-white/[0.035] hover:text-hi"
      >
        <PanelLeft className="h-[19px] w-[19px] flex-shrink-0" strokeWidth={1.8} />
        <span className={label}>Collapse</span>
      </button>
    </aside>
  );
});
Sidebar.displayName = 'Sidebar';
