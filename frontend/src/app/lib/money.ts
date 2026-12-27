import { useMemo } from 'react';
import { formatCompact, formatMoney } from './format';
import { useUser } from './queries';

/** Amount formatting in the signed-in user's currency. */
export const useMoney = () => {
  const { currency } = useUser();
  return useMemo(
    () => ({
      currency,
      full: (n: number) => formatMoney(n, currency),
      /** For averages and suggestions, where paise would suggest false precision. */
      whole: (n: number) => formatMoney(Math.round(n), currency),
      signed: (n: number) => formatMoney(n, currency, 'always'),
      compact: (n: number) => formatCompact(n, currency)
    }),
    [currency]
  );
};
