export const CURRENCIES: { code: string; name: string }[] = [
  { code: 'INR', name: 'Indian rupee' },
  { code: 'USD', name: 'US dollar' },
  { code: 'EUR', name: 'Euro' },
  { code: 'GBP', name: 'British pound' },
  { code: 'AED', name: 'UAE dirham' },
  { code: 'SGD', name: 'Singapore dollar' },
  { code: 'AUD', name: 'Australian dollar' },
  { code: 'CAD', name: 'Canadian dollar' },
  { code: 'JPY', name: 'Japanese yen' }
];
export const DATE_FORMATS = ['DD/MM/YYYY', 'MM/DD/YYYY', 'YYYY-MM-DD'];

const MINUS = '\u2212';

/** Building a formatter is slow, so each kind is created once. */
const formatters = new Map<string, Intl.NumberFormat>();
const formatter = (currency: string, options: Intl.NumberFormatOptions) => {
  const key = currency + JSON.stringify(options);
  let f = formatters.get(key);
  if (!f) {
    f = new Intl.NumberFormat(currency === 'INR' ? 'en-IN' : 'en-US', {
      style: 'currency',
      currency,
      currencyDisplay: 'narrowSymbol',
      ...options
    });
    formatters.set(key, f);
  }
  return f;
};

/** Full amount. Decimals appear only when there are some. */
export const formatMoney = (amount: number, currency: string, sign: 'auto' | 'always' = 'auto') => {
  const abs = Math.abs(amount);
  const digits = Number.isInteger(abs) ? 0 : 2;
  const text = formatter(currency, { minimumFractionDigits: digits, maximumFractionDigits: digits }).format(abs);
  if (amount < 0) return MINUS + text;
  return sign === 'always' && amount > 0 ? `+${text}` : text;
};

/** Short amount for chart axes, such as ₹1.2L or $12K. */
export const formatCompact = (amount: number, currency: string) =>
  (amount < 0 ? MINUS : '') +
  formatter(currency, { notation: 'compact', minimumFractionDigits: 0, maximumFractionDigits: 1 }).format(Math.abs(amount));

export const currencySymbol = (currency: string) =>
  formatter(currency, {}).formatToParts(0).find((p) => p.type === 'currency')?.value || currency;

const pad = (n: number) => String(n).padStart(2, '0');

/** Today on the user's own calendar, as YYYY-MM-DD. */
export const localToday = () => {
  const d = new Date();
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
};

/** Calendar dates are read as UTC everywhere, so they never move by a day. */
export const toDate = (day: string) => new Date(`${day}T00:00:00Z`);
export const addDays = (day: string, n: number) =>
  new Date(toDate(day).getTime() + n * 86400000).toISOString().slice(0, 10);

const dateText = (day: string, options: Intl.DateTimeFormatOptions) =>
  toDate(day).toLocaleDateString('en-GB', { timeZone: 'UTC', ...options });

export const formatDate = (day: string, format = 'DD/MM/YYYY') => {
  const [y, m, d] = day.split('-');
  return format.replace('YYYY', y).replace('MM', m).replace('DD', d);
};

/** "Today", "Yesterday", "24 Dec" or "24 Dec 2025". */
export const formatDay = (day: string) => {
  const today = localToday();
  if (day === today) return 'Today';
  if (day === addDays(today, -1)) return 'Yesterday';
  const sameYear = day.slice(0, 4) === today.slice(0, 4);
  return dateText(day, { day: 'numeric', month: 'short', ...(!sameYear && { year: 'numeric' }) });
};

/** Accepts YYYY-MM and YYYY-MM-DD. */
export const formatMonth = (key: string, style: 'short' | 'long' = 'short') =>
  dateText(`${key.slice(0, 7)}-01`, style === 'long' ? { month: 'long', year: 'numeric' } : { month: 'short' });

export const formatPercent = (n: number) => `${Number.isInteger(n) ? n : n.toFixed(1)}%`;

/** "just now", "5 min ago", "3 days ago". */
export const timeAgo = (iso: string) => {
  const minutes = Math.floor((Date.now() - new Date(iso).getTime()) / 60000);
  if (minutes < 1) return 'just now';
  if (minutes < 60) return `${minutes} min ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours} ${hours === 1 ? 'hour' : 'hours'} ago`;
  const days = Math.floor(hours / 24);
  return days < 30 ? `${days} ${days === 1 ? 'day' : 'days'} ago` : formatDay(iso.slice(0, 10));
};

/** A moment on the reader's own clock: "27 Dec 2026, 11:09 pm". */
export const formatMoment = (iso: string) =>
  new Date(iso).toLocaleString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', hour: 'numeric', minute: '2-digit', hour12: true });

/** Reads what a person types into an amount field: "1,250.50" -> 1250.5. */
export const parseAmount = (text: string): number | null => {
  const clean = text.replace(/[,\s]/g, '');
  return /^\d+(\.\d{0,2})?$|^\.\d{1,2}$/.test(clean) ? Number(clean) : null;
};
