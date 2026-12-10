import React, { useState, useRef, useEffect, useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  Home,
  Search,
  Bell,
  CheckCircle2,
  AlertTriangle,
  Info,
  RefreshCw,
  Target,
  Check,
  X,
  ArrowRight,
  XCircle,
  Menu,
  LogOut,
  Settings,
  Wallet,
  ArrowLeftRight,
  PieChart
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useFinance } from '../../context/FinanceContext';
import { formatINR, formatDate } from '../../utils/formatters';
import { useAppNavigate, useAppPath, useAppPathname, useIsDemo } from '../../context/DemoModeContext';

interface NavbarProps {
  pageTitle?: string;
  breadcrumbGroup?: string;
  onOpenMobileMenu?: () => void;
  searchQuery?: string;
  onSearchChange?: (val: string) => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  pageTitle = 'Dashboard',
  breadcrumbGroup,
  onOpenMobileMenu,
  searchQuery: controlledSearch,
  onSearchChange
}) => {
  const { profile, logout } = useAuth();
  const navigate = useAppNavigate();
  const toApp = useAppPath();
  const appPathname = useAppPathname();
  const isDemo = useIsDemo();
  const {
    accounts,
    transactions,
    budgets,
    goals,
    notifications,
    markNotificationAsRead,
    clearAllNotifications,
    refreshData,
    loading,
    acceptGoalSuggestion,
    declineGoalSuggestion
  } = useFinance();

  const [showNotifications, setShowNotifications] = useState(false);
  const [showProfileMenu, setShowProfileMenu] = useState(false);
  const [internalSearch, setInternalSearch] = useState('');
  const [showSearchDropdown, setShowSearchDropdown] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);

  // Success / Decline Modal States for Admin Goal Suggestions (preserved)
  const [acceptedGoalPopup, setAcceptedGoalPopup] = useState<{
    title: string;
    targetAmount: number;
    targetDate: string;
  } | null>(null);
  const [declinedGoalPopup, setDeclinedGoalPopup] = useState<{ title: string } | null>(null);

  const notifRef = useRef<HTMLDivElement>(null);
  const profileRef = useRef<HTMLDivElement>(null);
  const searchRef = useRef<HTMLDivElement>(null);

  const searchValue = controlledSearch !== undefined ? controlledSearch : internalSearch;
  const handleSearchInput = (val: string) => {
    if (onSearchChange) onSearchChange(val);
    setInternalSearch(val);
    setShowSearchDropdown(val.trim().length > 0);
  };

  const unreadCount = notifications.filter((n) => !n.read).length;

  // Compute breadcrumb group based on route when not explicitly provided
  const resolvedGroup = useMemo(() => {
    if (breadcrumbGroup) return breadcrumbGroup;
    const path = appPathname;
    if (path.startsWith('/dashboard')) return 'Overview';
    if (path.startsWith('/accounts')) return 'Account';
    if (path.startsWith('/transactions') || path.startsWith('/budgets') || path.startsWith('/goals')) {
      return 'Activity';
    }
    if (path.startsWith('/reports')) return 'Insights';
    if (path.startsWith('/admin')) return 'Admin';
    return 'Others';
  }, [breadcrumbGroup, appPathname]);

  // Live instant search across real accounts, transactions, budgets, and goals
  const searchResults = useMemo(() => {
    const q = searchValue.trim().toLowerCase();
    if (!q) return [];
    const results: Array<{
      id: string;
      label: string;
      sublabel: string;
      value?: string;
      type: 'Account' | 'Transaction' | 'Budget' | 'Goal';
      path: string;
    }> = [];

    accounts.forEach((a) => {
      if (a.name.toLowerCase().includes(q) || a.type.toLowerCase().includes(q) || a.accountNumber.includes(q)) {
        results.push({
          id: `acc-${a.id}`,
          label: a.name,
          sublabel: `${a.type.charAt(0).toUpperCase() + a.type.slice(1)} •••• ${a.accountNumber}`,
          value: formatINR(a.balance),
          type: 'Account',
          path: '/accounts'
        });
      }
    });

    transactions.forEach((t) => {
      if (t.title.toLowerCase().includes(q) || t.category.toLowerCase().includes(q)) {
        results.push({
          id: `tx-${t.id}`,
          label: t.title,
          sublabel: `${t.category} · ${formatDate(t.date)}`,
          value: `${t.type === 'income' ? '+' : '-'}${formatINR(t.amount)}`,
          type: 'Transaction',
          path: '/transactions'
        });
      }
    });

    budgets.forEach((b) => {
      if (b.category.toLowerCase().includes(q)) {
        results.push({
          id: `bud-${b.id}`,
          label: `${b.category} Budget`,
          sublabel: `Spent ${formatINR(b.spentAmount)} of ${formatINR(b.limitAmount)}`,
          type: 'Budget',
          path: '/budgets'
        });
      }
    });

    goals.forEach((g) => {
      if (g.title.toLowerCase().includes(q) || (g.category || '').toLowerCase().includes(q)) {
        results.push({
          id: `goal-${g.id}`,
          label: g.title,
          sublabel: `Target ${formatINR(g.targetAmount)}`,
          value: formatINR(g.currentAmount),
          type: 'Goal',
          path: '/goals'
        });
      }
    });

    return results.slice(0, 7);
  }, [searchValue, accounts, transactions, budgets, goals]);

  const handleManualRefresh = async () => {
    setIsRefreshing(true);
    await refreshData();
    setTimeout(() => setIsRefreshing(false), 450);
  };

  const handleAcceptGoal = async (notifItem: any) => {
    try {
      let sugId = notifItem.suggestionData?.suggestionId;
      let title = notifItem.suggestionData?.title;
      let targetAmount = notifItem.suggestionData?.targetAmount;
      let targetDate = notifItem.suggestionData?.targetDate;
      let category = notifItem.suggestionData?.category || 'Savings';

      if (!title || !targetAmount) {
        const msg = notifItem.message || '';
        if (msg.toLowerCase().includes('emergency')) title = 'Emergency Fund';
        else if (msg.toLowerCase().includes('macbook')) title = 'New Macbook Pro';
        else if (msg.toLowerCase().includes('vacation')) title = 'Europe Summer Vacation';
        else title = 'Admin Suggested Goal';

        const amtMatch = msg.match(/₹?\s*([\d,]+)/);
        targetAmount = amtMatch ? parseInt(amtMatch[1].replace(/,/g, ''), 10) : 100000;
        const dateMatch = msg.match(/\b\d{4}-\d{2}-\d{2}\b/);
        targetDate = dateMatch ? dateMatch[0] : '2027-06-30';
      }

      sugId = sugId || `sug-${Date.now()}`;
      const createdGoal = await acceptGoalSuggestion(sugId, {
        title: title || 'Emergency Fund',
        targetAmount: targetAmount || 100000,
        targetDate: targetDate || '2027-06-30',
        category: category || 'Savings'
      });

      markNotificationAsRead(notifItem.id);
      setShowNotifications(false);
      setAcceptedGoalPopup({
        title: createdGoal?.title || title || 'Emergency Fund',
        targetAmount: createdGoal?.targetAmount || targetAmount || 100000,
        targetDate: createdGoal?.targetDate || targetDate || '2027-06-30'
      });
    } catch (e) {
      console.error('handleAcceptGoal error:', e);
    }
  };

  const handleDeclineGoal = (notifItem: any) => {
    const sugId = notifItem.suggestionData?.suggestionId || `sug-${Date.now()}`;
    const title = notifItem.suggestionData?.title || 'Goal Suggestion';

    declineGoalSuggestion(sugId);
    markNotificationAsRead(notifItem.id);
    setShowNotifications(false);
    setDeclinedGoalPopup({ title });
  };

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (notifRef.current && !notifRef.current.contains(event.target as Node)) {
        setShowNotifications(false);
      }
      if (profileRef.current && !profileRef.current.contains(event.target as Node)) {
        setShowProfileMenu(false);
      }
      if (searchRef.current && !searchRef.current.contains(event.target as Node)) {
        setShowSearchDropdown(false);
      }
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setShowNotifications(false);
        setShowProfileMenu(false);
        setShowSearchDropdown(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  return (
    <>
      <header className="h-14 bg-[#08090B]/95 backdrop-blur-sm border-b border-[#1A1D23] px-4 sm:px-6 lg:px-7 flex items-center justify-between gap-3 sticky top-0 z-20 select-none">
        {/* Left: Mobile Drawer Trigger + Home Icon + Breadcrumb */}
        <div className="flex items-center gap-2.5 min-w-0">
          {onOpenMobileMenu && (
            <button
              type="button"
              onClick={onOpenMobileMenu}
              aria-label="Open navigation menu"
              className="lg:hidden w-8 h-8 rounded-lg bg-[#101114] border border-[#22252B] text-[#8E95A2] hover:text-[#F4F5F7] flex items-center justify-center flex-shrink-0 transition-colors"
            >
              <Menu className="w-4 h-4" />
            </button>
          )}

          <nav aria-label="Breadcrumb" className="flex items-center text-[13px] min-w-0">
            <Link
              to={toApp('/dashboard')}
              aria-label="Dashboard Home"
              className="text-[#8E95A2] hover:text-[#F4F5F7] transition-colors flex-shrink-0 focus:outline-none focus-visible:ring-1 focus-visible:ring-[#4B5563] rounded"
            >
              <Home className="w-4 h-4" strokeWidth={1.65} />
            </Link>
            <span className="text-[#6E7480] ml-2.5 truncate hidden sm:inline">{resolvedGroup}</span>
            <span className="text-[#3A3F4B] mx-2 hidden sm:inline">/</span>
            <span className="text-[#F4F5F7] font-medium truncate ml-2 sm:ml-0">{pageTitle}</span>
            {isDemo && (
              <span className="hidden sm:inline-flex ml-2.5 px-1.5 py-0.5 rounded-md bg-[#7870B5]/20 border border-[#8B85B8]/40 text-[9.5px] font-semibold tracking-[0.12em] text-[#CBC7E8] flex-shrink-0">
                DEMO
              </span>
            )}
          </nav>
        </div>

        {/* Right: Compact Search Field + Sync + Notifications + Profile Avatar */}
        <div className="flex items-center gap-2.5">
          {/* Functional Search Bar */}
          <div className="relative w-40 sm:w-56 md:w-64" ref={searchRef}>
            <Search
              className="w-3.5 h-3.5 text-[#6E7480] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
              strokeWidth={1.75}
            />
            <input
              type="text"
              placeholder="Search..."
              aria-label="Search accounts, transactions, budgets, or goals"
              value={searchValue}
              onFocus={() => {
                if (searchValue.trim().length > 0) setShowSearchDropdown(true);
              }}
              onChange={(e) => handleSearchInput(e.target.value)}
              className="w-full h-8 bg-[#0E1014] border border-[#22252B] rounded-lg pl-8 pr-7 text-[12px] text-[#F4F5F7] placeholder-[#6B7280] focus:outline-none focus:border-[#3A404D] transition-colors"
            />
            {searchValue && (
              <button
                type="button"
                onClick={() => handleSearchInput('')}
                aria-label="Clear search"
                className="absolute right-2 top-1/2 -translate-y-1/2 text-[#6E7480] hover:text-[#F4F5F7]"
              >
                <X className="w-3 h-3" />
              </button>
            )}

            {/* Search Results Popover */}
            {showSearchDropdown && (
              <div className="absolute right-0 mt-2 w-72 sm:w-80 bg-[#0F1115] border border-[#242832] rounded-xl shadow-2xl z-50 overflow-hidden">
                <div className="px-3 py-2 border-b border-[#1A1D23] text-[10px] font-medium uppercase tracking-wider text-[#6E7480] flex items-center justify-between">
                  <span>Search Results</span>
                  <span>{searchResults.length} found</span>
                </div>
                {searchResults.length === 0 ? (
                  <div className="p-4 text-center text-xs text-[#6E7480]">
                    No matching accounts, transactions, or goals.
                  </div>
                ) : (
                  <div className="max-h-72 overflow-y-auto divide-y divide-[#1A1D23]">
                    {searchResults.map((res) => (
                      <button
                        key={res.id}
                        type="button"
                        onClick={() => {
                          setShowSearchDropdown(false);
                          navigate(res.path);
                        }}
                        className="w-full px-3 py-2.5 flex items-center justify-between gap-2 text-left hover:bg-[#161920] transition-colors"
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <span className="w-6 h-6 rounded-md bg-[#161920] border border-[#242832] flex items-center justify-center text-[#8E95A2] flex-shrink-0">
                            {res.type === 'Account' && <Wallet className="w-3 h-3" />}
                            {res.type === 'Transaction' && <ArrowLeftRight className="w-3 h-3" />}
                            {res.type === 'Budget' && <PieChart className="w-3 h-3" />}
                            {res.type === 'Goal' && <Target className="w-3 h-3" />}
                          </span>
                          <div className="min-w-0">
                            <div className="text-[12px] font-medium text-[#F4F5F7] truncate">{res.label}</div>
                            <div className="text-[10.5px] text-[#6E7480] truncate">{res.sublabel}</div>
                          </div>
                        </div>
                        {res.value && (
                          <span className="text-[11px] font-medium text-[#D1D5DB] font-financial flex-shrink-0">
                            {res.value}
                          </span>
                        )}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Subtle Sync / Refresh Button */}
          <button
            type="button"
            onClick={handleManualRefresh}
            title="Refresh wealth data"
            aria-label="Refresh wealth data"
            className="w-8 h-8 rounded-lg bg-[#0E1014] border border-[#22252B] hover:border-[#323741] flex items-center justify-center text-[#8E95A2] hover:text-[#F4F5F7] transition-colors focus:outline-none focus-visible:ring-1 focus-visible:ring-[#4B5563]"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isRefreshing || loading ? 'animate-spin text-[#D1D5DB]' : ''}`} />
          </button>

          {/* Notifications Bell */}
          <div className="relative" ref={notifRef}>
            <button
              type="button"
              onClick={() => setShowNotifications((prev) => !prev)}
              aria-label="Notifications"
              className="w-8 h-8 rounded-lg bg-[#0E1014] border border-[#22252B] hover:border-[#323741] flex items-center justify-center text-[#8E95A2] hover:text-[#F4F5F7] transition-colors relative focus:outline-none focus-visible:ring-1 focus-visible:ring-[#4B5563]"
            >
              <Bell className="w-3.5 h-3.5" strokeWidth={1.75} />
              {unreadCount > 0 && (
                <span className="absolute top-1.5 right-1.5 w-1.5 h-1.5 bg-[#34D399] rounded-full ring-2 ring-[#0E1014]" />
              )}
            </button>

            {showNotifications && (
              <div className="absolute right-0 mt-2 w-80 sm:w-96 bg-[#0F1115] border border-[#242832] rounded-xl shadow-2xl z-50 overflow-hidden">
                <div className="px-4 py-3 border-b border-[#1A1D23] flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <h3 className="font-medium text-xs text-[#F4F5F7]">Notifications</h3>
                    {unreadCount > 0 && (
                      <span className="text-[10px] font-medium px-1.5 py-0.5 rounded bg-[#181B22] text-[#D1D5DB] border border-[#262A33]">
                        {unreadCount} new
                      </span>
                    )}
                  </div>
                  {notifications.length > 0 && (
                    <button
                      type="button"
                      onClick={clearAllNotifications}
                      className="text-[11px] text-[#8E95A2] hover:text-[#F4F5F7] transition-colors"
                    >
                      Mark all read
                    </button>
                  )}
                </div>

                <div className="max-h-96 overflow-y-auto divide-y divide-[#1A1D23]">
                  {notifications.length === 0 ? (
                    <div className="p-6 text-center text-xs text-[#6E7480]">
                      No notifications available.
                    </div>
                  ) : (
                    notifications.map((item) => (
                      <div
                        key={item.id}
                        onClick={() => markNotificationAsRead(item.id)}
                        className={`p-3.5 flex items-start gap-3 cursor-pointer hover:bg-[#15181F] transition-colors ${
                          !item.read ? 'bg-[#12151B]' : ''
                        }`}
                      >
                        <div className="mt-0.5 flex-shrink-0">
                          {item.suggestionData || item.title.includes('Goal') ? (
                            <Target className="w-4 h-4 text-[#9CA3AF]" />
                          ) : item.type === 'warning' ? (
                            <AlertTriangle className="w-4 h-4 text-[#D97706]" />
                          ) : item.type === 'success' ? (
                            <CheckCircle2 className="w-4 h-4 text-[#34D399]" />
                          ) : (
                            <Info className="w-4 h-4 text-[#9CA3AF]" />
                          )}
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="text-xs font-medium text-[#F4F5F7] flex items-center justify-between gap-2">
                            <span className="truncate">{item.title}</span>
                            <span className="text-[10px] text-[#6E7480] flex-shrink-0">{item.timestamp}</span>
                          </div>
                          <p className="text-[11px] text-[#8E95A2] mt-1 leading-snug">{item.message}</p>

                          {(item.suggestionData || item.title.toLowerCase().includes('goal suggestion')) && (
                            <div className="mt-2.5 flex items-center gap-2" onClick={(e) => e.stopPropagation()}>
                              <button
                                type="button"
                                onClick={() => handleAcceptGoal(item)}
                                className="px-3 py-1.5 rounded-lg bg-[#1C212B] hover:bg-[#252B37] border border-[#2F3542] text-[#F4F5F7] text-[11px] font-medium flex items-center gap-1 transition-colors cursor-pointer"
                              >
                                <Check className="w-3 h-3 text-[#34D399]" /> Accept Goal
                              </button>
                              <button
                                type="button"
                                onClick={() => handleDeclineGoal(item)}
                                className="px-3 py-1.5 rounded-lg bg-[#121419] hover:bg-[#191C22] border border-[#22252B] text-[#8E95A2] text-[11px] font-medium transition-colors cursor-pointer"
                              >
                                Decline
                              </button>
                            </div>
                          )}
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}
          </div>

          {/* User Profile Avatar */}
          <div className="relative pl-1" ref={profileRef}>
            <button
              type="button"
              onClick={() => setShowProfileMenu((prev) => !prev)}
              aria-label="User account menu"
              className="flex items-center rounded-full focus:outline-none focus-visible:ring-1 focus-visible:ring-[#4B5563]"
            >
              <img
                src={
                  profile?.avatarUrl ||
                  'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80'
                }
                alt={profile?.fullName || 'Profile Avatar'}
                className="w-8 h-8 rounded-full object-cover border border-[#2A2E37] bg-[#101114]"
              />
            </button>

            {showProfileMenu && (
              <div className="absolute right-0 mt-2 w-52 bg-[#0F1115] border border-[#242832] rounded-xl p-1.5 shadow-2xl z-50">
                <div className="px-2.5 py-2 border-b border-[#1A1D23] mb-1">
                  <div className="text-xs font-medium text-[#F4F5F7] truncate">
                    {profile?.fullName || 'Investor'}
                  </div>
                  <div className="text-[10.5px] text-[#6E7480] truncate">{profile?.email}</div>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setShowProfileMenu(false);
                    navigate('/settings');
                  }}
                  className="w-full flex items-center gap-2 px-2.5 py-2 rounded-lg text-xs text-[#D1D5DB] hover:text-white hover:bg-[#171A21] transition-colors"
                >
                  <Settings className="w-3.5 h-3.5 text-[#8E95A2]" />
                  <span>Account Settings</span>
                </button>
                <button
                  type="button"
                  onClick={async () => {
                    setShowProfileMenu(false);
                    if (isDemo) {
                      navigate('/');
                      return;
                    }
                    await logout();
                    navigate('/login', { replace: true });
                  }}
                  className="w-full flex items-center gap-2 px-2.5 py-2 rounded-lg text-xs text-[#F87171] hover:bg-[#211518] transition-colors"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span>{isDemo ? 'Exit Demo' : 'Sign Out'}</span>
                </button>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* GOAL ACCEPTED POPUP MODAL (preserved functionality, refined VYNQRO styling) */}
      {acceptedGoalPopup && (
        <div className="fixed inset-0 bg-black/75 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-[#0F1115] border border-[#242832] rounded-2xl p-6 max-w-md w-full shadow-2xl space-y-5 relative text-center">
            <button
              type="button"
              onClick={() => setAcceptedGoalPopup(null)}
              className="absolute top-4 right-4 w-7 h-7 rounded-lg bg-[#171A21] text-[#8E95A2] hover:text-white flex items-center justify-center"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="w-12 h-12 rounded-full bg-emerald-500/10 border border-emerald-500/25 text-[#34D399] flex items-center justify-center mx-auto">
              <CheckCircle2 className="w-6 h-6" />
            </div>

            <div className="space-y-1">
              <h3 className="text-base font-semibold text-[#F4F5F7]">
                "{acceptedGoalPopup.title}" Added
              </h3>
              <p className="text-xs text-[#8E95A2]">
                The suggested goal has been added to your active savings goals.
              </p>
            </div>

            <div className="grid grid-cols-2 gap-3 bg-[#090A0D] p-3.5 rounded-xl border border-[#1E2128] text-xs text-left">
              <div>
                <div className="text-[10px] text-[#6E7480] uppercase">Target Amount</div>
                <div className="text-sm font-semibold text-[#34D399] font-financial mt-0.5">
                  {formatINR(acceptedGoalPopup.targetAmount)}
                </div>
              </div>
              <div>
                <div className="text-[10px] text-[#6E7480] uppercase">Target Date</div>
                <div className="text-xs font-medium text-[#F4F5F7] mt-1">
                  {formatDate(acceptedGoalPopup.targetDate)}
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={() => {
                  setAcceptedGoalPopup(null);
                  navigate('/goals');
                }}
                className="flex-1 py-2.5 rounded-lg bg-[#1D212B] hover:bg-[#262B38] border border-[#2E3442] text-[#F4F5F7] text-xs font-medium flex items-center justify-center gap-1.5 transition-colors"
              >
                <span>View Goals</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => setAcceptedGoalPopup(null)}
                className="px-4 py-2.5 rounded-lg bg-[#13151A] hover:bg-[#1A1D24] border border-[#22252B] text-[#8E95A2] text-xs font-medium transition-colors"
              >
                Dismiss
              </button>
            </div>
          </div>
        </div>
      )}

      {/* GOAL DECLINED POPUP MODAL */}
      {declinedGoalPopup && (
        <div className="fixed inset-0 bg-black/75 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-[#0F1115] border border-[#242832] rounded-2xl p-6 max-w-md w-full shadow-2xl space-y-4 relative text-center">
            <button
              type="button"
              onClick={() => setDeclinedGoalPopup(null)}
              className="absolute top-4 right-4 w-7 h-7 rounded-lg bg-[#171A21] text-[#8E95A2] hover:text-white flex items-center justify-center"
            >
              <X className="w-4 h-4" />
            </button>
            <div className="w-12 h-12 rounded-full bg-amber-500/10 border border-amber-500/25 text-amber-400 flex items-center justify-center mx-auto">
              <XCircle className="w-6 h-6" />
            </div>
            <div className="space-y-1">
              <h3 className="text-base font-semibold text-[#F4F5F7]">
                "{declinedGoalPopup.title}" Declined
              </h3>
              <p className="text-xs text-[#8E95A2]">No goal was added to your account.</p>
            </div>
            <button
              type="button"
              onClick={() => setDeclinedGoalPopup(null)}
              className="w-full py-2.5 rounded-lg bg-[#171A21] hover:bg-[#1E222B] border border-[#242832] text-[#F4F5F7] text-xs font-medium transition-colors"
            >
              Dismiss
            </button>
          </div>
        </div>
      )}
    </>
  );
};
