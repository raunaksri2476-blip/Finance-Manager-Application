import React, { useState, useRef, useEffect, useMemo } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import {
  LayoutGrid,
  Briefcase,
  Wallet,
  Bookmark,
  ArrowLeftRight,
  PieChart,
  Target,
  BarChart2,
  TrendingUp,
  LineChart,
  Headphones,
  Settings,
  LogOut,
  User,
  ShieldCheck,
  ChevronLeft,
  ChevronRight,
  X
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useFinance } from '../../context/FinanceContext';
import { useAppNavigate, useAppPath, useAppPathname, useIsDemo } from '../../context/DemoModeContext';

interface SidebarProps {
  isCollapsed: boolean;
  onToggleCollapse: () => void;
  isMobileOpen: boolean;
  onCloseMobile: () => void;
}

interface NavItemConfig {
  label: string;
  to: string;
  matchPath: string;
  matchSearch?: string;
  icon: React.ElementType;
  badge?: string | number;
  dot?: boolean;
}

interface NavGroupConfig {
  title: string;
  items: NavItemConfig[];
}

export const VynqroLogoMark: React.FC<{ className?: string }> = ({ className = 'w-6 h-6' }) => (
  <svg
    viewBox="0 0 28 28"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    aria-hidden="true"
  >
    <path
      d="M4.5 6.5L12.6 21.5H15.4L23.5 6.5H19.4L14 16.9L8.6 6.5H4.5Z"
      fill="#E5E7EB"
    />
    <path
      d="M11.2 6.5L14 11.9L16.8 6.5H11.2Z"
      fill="#8E95A2"
    />
  </svg>
);

export const Sidebar: React.FC<SidebarProps> = ({
  isCollapsed,
  onToggleCollapse,
  isMobileOpen,
  onCloseMobile
}) => {
  const { profile, logout } = useAuth();
  const { notifications } = useFinance();
  const navigate = useAppNavigate();
  const toApp = useAppPath();
  const appPathname = useAppPathname();
  const isDemo = useIsDemo();
  const location = useLocation();
  const [showProfileMenu, setShowProfileMenu] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  const profileRef = useRef<HTMLDivElement>(null);

  const unreadCount = useMemo(
    () => notifications.filter((n) => !n.read).length,
    [notifications]
  );

  // Persist and format a genuine last-login date
  const lastLoginDisplay = useMemo(() => {
    try {
      const stored = localStorage.getItem('vynqro_last_login');
      const now = new Date();
      if (!stored) {
        localStorage.setItem('vynqro_last_login', now.toISOString());
      }
      const dateObj = stored ? new Date(stored) : now;
      if (isNaN(dateObj.getTime())) {
        return now.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
      }
      return dateObj.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
    } catch {
      return new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
    }
  }, []);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (profileRef.current && !profileRef.current.contains(event.target as Node)) {
        setShowProfileMenu(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Close mobile drawer on route change
  useEffect(() => {
    onCloseMobile();
  }, [location.pathname, location.search]);

  const handleLogout = async (e: React.MouseEvent) => {
    e.stopPropagation();
    if (loggingOut) return;
    if (isDemo) {
      // Exiting the demo never touches any real session.
      navigate('/');
      return;
    }
    setLoggingOut(true);
    try {
      await logout();
      navigate('/login', { replace: true });
    } catch (err) {
      console.error('Logout error:', err);
    } finally {
      setLoggingOut(false);
    }
  };

  const isAdmin = profile?.role === 'admin' || profile?.isAdmin;
  const displayName = useMemo(() => {
    const raw = (profile?.fullName || 'Investor').trim();
    return raw.split(/\s+/)[0] || raw;
  }, [profile?.fullName]);

  const navGroups: NavGroupConfig[] = useMemo(() => {
    const groups: NavGroupConfig[] = [
      {
        title: 'Overview',
        items: [
          {
            label: 'Dashboard',
            to: '/dashboard',
            matchPath: '/dashboard',
            icon: LayoutGrid
          }
        ]
      },
      {
        title: 'Account',
        items: [
          {
            label: 'Portfolio',
            to: '/accounts?view=portfolio',
            matchPath: '/accounts',
            matchSearch: '?view=portfolio',
            icon: Briefcase,
            dot: true
          },
          {
            label: 'Accounts',
            to: '/accounts',
            matchPath: '/accounts',
            matchSearch: '',
            icon: Wallet
          },
          {
            label: 'Watchlist',
            to: '/accounts?view=watchlist',
            matchPath: '/accounts',
            matchSearch: '?view=watchlist',
            icon: Bookmark
          }
        ]
      },
      {
        title: 'Activity',
        items: [
          {
            label: 'Transactions',
            to: '/transactions',
            matchPath: '/transactions',
            icon: ArrowLeftRight
          },
          {
            label: 'Budgets',
            to: '/budgets',
            matchPath: '/budgets',
            icon: PieChart
          },
          {
            label: 'Goals',
            to: '/goals',
            matchPath: '/goals',
            icon: Target
          }
        ]
      },
      {
        title: 'Insights',
        items: [
          {
            label: 'Analytics',
            to: '/reports',
            matchPath: '/reports',
            matchSearch: '',
            icon: BarChart2
          },
          {
            label: 'Market Trends',
            to: '/reports?view=trends',
            matchPath: '/reports',
            matchSearch: '?view=trends',
            icon: TrendingUp
          },
          {
            label: 'Insights',
            to: '/reports?view=insights',
            matchPath: '/reports',
            matchSearch: '?view=insights',
            icon: LineChart
          }
        ]
      },
      {
        title: 'Others',
        items: [
          {
            label: 'Support',
            to: '/settings?view=support',
            matchPath: '/settings',
            matchSearch: '?view=support',
            icon: Headphones,
            badge: unreadCount > 0 ? unreadCount : undefined
          },
          {
            label: 'Settings',
            to: '/settings',
            matchPath: '/settings',
            matchSearch: '',
            icon: Settings
          }
        ]
      }
    ];

    if (isAdmin) {
      groups.push({
        title: 'Admin',
        items: [
          {
            label: 'Admin Portal',
            to: '/admin',
            matchPath: '/admin',
            icon: ShieldCheck
          }
        ]
      });
    }

    return groups;
  }, [isAdmin, unreadCount]);

  const checkItemActive = (item: NavItemConfig) => {
    if (item.matchPath === '/admin') {
      return appPathname.startsWith('/admin');
    }
    if (appPathname !== item.matchPath) return false;
    if (item.matchSearch !== undefined) {
      return location.search === item.matchSearch;
    }
    return true;
  };

  const renderSidebarBody = (compact: boolean) => (
    <div
      className="flex flex-col h-full bg-[#101114] text-[#F4F5F7] border-r border-[#1E2128] select-none relative"
      style={{
        backgroundImage:
          'radial-gradient(120% 24% at 20% 0%, rgba(148, 163, 184, 0.08) 0%, rgba(16, 17, 20, 0) 100%)'
      }}
    >
      {/* Top Brand Header + Collapse Control */}
      <div
        className={`flex items-center ${
          compact ? 'justify-center px-3' : 'justify-between px-5'
        } pt-5 pb-4`}
      >
        <button
          type="button"
          onClick={() => navigate('/dashboard')}
          className="flex items-center gap-3 text-left focus:outline-none focus-visible:ring-1 focus-visible:ring-[#4B5563] rounded-lg"
          title="VYNQRO – Personal Wealth Management"
        >
          <div className="w-8 h-8 rounded-lg bg-[#16181E] border border-[#242832] flex items-center justify-center flex-shrink-0">
            <VynqroLogoMark className="w-5 h-5" />
          </div>
          {!compact && (
            <div className="min-w-0">
              <div className="text-[14px] font-semibold tracking-[0.04em] text-[#F4F5F7] leading-tight">
                VYNQRO
              </div>
              <div className="text-[11px] text-[#6E7480] font-normal leading-tight mt-0.5 truncate">
                Personal Wealth Management
              </div>
            </div>
          )}
        </button>

        {/* Desktop Collapse Toggle */}
        {!compact && (
          <button
            type="button"
            onClick={onToggleCollapse}
            aria-label="Collapse sidebar"
            title="Collapse sidebar"
            className="hidden lg:flex w-7 h-7 rounded-full bg-[#16181E] hover:bg-[#1E2129] border border-[#242832] text-[#8E95A2] hover:text-[#F4F5F7] items-center justify-center transition-colors duration-150 flex-shrink-0 focus:outline-none focus-visible:ring-1 focus-visible:ring-[#6B7280]"
          >
            <ChevronLeft className="w-3.5 h-3.5" />
          </button>
        )}

        {/* Mobile Close Button */}
        <button
          type="button"
          onClick={onCloseMobile}
          aria-label="Close navigation menu"
          className="lg:hidden w-7 h-7 rounded-full bg-[#16181E] hover:bg-[#1E2129] border border-[#242832] text-[#8E95A2] hover:text-[#F4F5F7] flex items-center justify-center transition-colors duration-150"
        >
          <X className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Expand button when collapsed on desktop */}
      {compact && (
        <div className="hidden lg:flex justify-center pb-3">
          <button
            type="button"
            onClick={onToggleCollapse}
            aria-label="Expand sidebar"
            title="Expand sidebar"
            className="w-7 h-7 rounded-full bg-[#16181E] hover:bg-[#1E2129] border border-[#242832] text-[#8E95A2] hover:text-[#F4F5F7] flex items-center justify-center transition-colors duration-150 focus:outline-none focus-visible:ring-1 focus-visible:ring-[#6B7280]"
          >
            <ChevronRight className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* User Greeting Section (matches Quantix 'Welcome Back, Jason / Last login') */}
      {!compact && (
        <div className="px-5 pt-2 pb-5 border-b border-[#1A1D23]">
          <div className="text-[21px] leading-[1.22] font-medium tracking-[-0.02em] text-[#F4F5F7]">
            Welcome
            <br />
            Back, {displayName}
          </div>
          <div className="text-[11px] text-[#6E7480] font-normal mt-2">
            Last login: {lastLoginDisplay}
          </div>
        </div>
      )}

      {/* Navigation Groups */}
      <nav
        aria-label="Primary navigation"
        className={`flex-1 overflow-y-auto ${compact ? 'px-2.5' : 'px-3.5'} py-4 space-y-5`}
      >
        {navGroups.map((group) => (
          <div key={group.title} className="space-y-1">
            {!compact ? (
              <div className="px-2.5 pb-1 text-[11px] font-medium text-[#646A76]">
                {group.title}
              </div>
            ) : (
              <div className="h-px bg-[#1B1E25] mx-2 my-2" />
            )}

            {group.items.map((item) => {
              const IconComponent = item.icon;
              const isActive = checkItemActive(item);

              return (
                <NavLink
                  key={`${group.title}-${item.label}`}
                  to={toApp(item.to)}
                  title={compact ? item.label : undefined}
                  className={`relative flex items-center ${
                    compact ? 'justify-center px-2 py-2.5' : 'justify-between px-3 py-2.5'
                  } rounded-xl text-[13px] transition-colors duration-150 focus:outline-none focus-visible:ring-1 focus-visible:ring-[#4B5563] ${
                    isActive
                      ? 'vynqro-nav-active text-[#F4F5F7] font-medium'
                      : 'text-[#8E95A2] hover:text-[#E5E7EB] hover:bg-[#16181E] border border-transparent'
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <IconComponent
                      className={`w-[16px] h-[16px] flex-shrink-0 ${
                        isActive ? 'text-[#F4F5F7]' : 'text-[#767D8A]'
                      }`}
                      strokeWidth={1.75}
                    />
                    {!compact && <span className="truncate">{item.label}</span>}
                  </div>

                  {!compact && (
                    <div className="flex items-center gap-2 flex-shrink-0">
                      {item.badge !== undefined && (
                        <span className="min-w-[20px] h-5 px-1.5 rounded-md bg-[#191C22] border border-[#262A33] text-[10px] font-medium text-[#A1A7B3] flex items-center justify-center">
                          {item.badge}
                        </span>
                      )}
                      {item.dot && !isActive && (
                        <span className="w-4 h-4 rounded bg-[#181B21] border border-[#242832] flex items-center justify-center">
                          <span className="w-1.5 h-1.5 rounded-[2px] bg-[#7B8291]" />
                        </span>
                      )}
                      {isActive && (
                        <span
                          className="w-[2.5px] h-4 rounded-full bg-[#E5E7EB]"
                          aria-hidden="true"
                        />
                      )}
                    </div>
                  )}
                </NavLink>
              );
            })}
          </div>
        ))}
      </nav>

      {/* Bottom Compact User Profile & Logout Bar */}
      <div
        className="px-3 py-3 border-t border-[#1A1D23] bg-[#0D0E11] relative"
        ref={profileRef}
      >
        {showProfileMenu && (
          <div className="absolute bottom-full left-3 right-3 mb-2 bg-[#13151A] border border-[#242832] rounded-xl p-1.5 shadow-2xl z-50">
            <button
              type="button"
              onClick={() => {
                setShowProfileMenu(false);
                navigate('/settings');
              }}
              className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-medium text-[#D1D5DB] hover:text-white hover:bg-[#1B1E26] transition-colors"
            >
              <User className="w-3.5 h-3.5 text-[#8E95A2]" />
              <span>Profile Settings</span>
            </button>
            <button
              type="button"
              onClick={handleLogout}
              disabled={loggingOut}
              className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-medium text-[#F87171] hover:bg-[#24161A] transition-colors"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>{isDemo ? 'Exit demo' : loggingOut ? 'Signing out...' : 'Sign out'}</span>
            </button>
          </div>
        )}

        <div className={`flex items-center ${compact ? 'justify-center' : 'justify-between gap-2'}`}>
          <button
            type="button"
            onClick={() => setShowProfileMenu((prev) => !prev)}
            className={`flex items-center gap-2.5 min-w-0 ${
              compact ? 'p-1' : 'flex-1 p-1.5'
            } rounded-lg hover:bg-[#16181E] transition-colors text-left focus:outline-none focus-visible:ring-1 focus-visible:ring-[#4B5563]`}
          >
            <img
              src={
                profile?.avatarUrl ||
                'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80'
              }
              alt={profile?.fullName || 'User profile'}
              className="w-8 h-8 rounded-full object-cover border border-[#2A2E37] flex-shrink-0"
            />
            {!compact && (
              <div className="min-w-0 flex-1">
                <div className="text-[12px] font-medium text-[#F4F5F7] truncate">
                  {profile?.fullName || 'Raunak'}
                </div>
                <div className="text-[10.5px] text-[#6E7480] truncate">
                  {profile?.email || 'raunak@vynqro.app'}
                </div>
              </div>
            )}
          </button>

          {!compact && (
            <button
              type="button"
              onClick={handleLogout}
              title={isDemo ? 'Exit demo' : 'Logout'}
              aria-label={isDemo ? 'Exit demo' : 'Logout'}
              disabled={loggingOut}
              className="w-8 h-8 rounded-lg flex items-center justify-center text-[#767D8A] hover:text-[#F87171] hover:bg-[#1B1518] transition-colors flex-shrink-0 focus:outline-none focus-visible:ring-1 focus-visible:ring-[#4B5563]"
            >
              <LogOut className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Fixed Sidebar */}
      <aside
        className={`hidden lg:block h-screen sticky top-0 z-30 flex-shrink-0 transition-[width] duration-200 ease-out ${
          isCollapsed ? 'w-[72px]' : 'w-[248px]'
        }`}
      >
        {renderSidebarBody(isCollapsed)}
      </aside>

      {/* Tablet / Mobile Slide-Over Drawer */}
      {isMobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-black/70 backdrop-blur-[2px]"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <div className="relative z-10 w-[264px] max-w-[82vw] h-full">
            {renderSidebarBody(false)}
          </div>
        </div>
      )}
    </>
  );
};
