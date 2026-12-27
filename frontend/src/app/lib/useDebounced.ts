import { useEffect, useState } from 'react';

/** The value once it has stopped changing for a moment. */
export const useDebounced = <T>(value: T, ms: number) => {
  const [settled, setSettled] = useState(value);
  useEffect(() => {
    const timer = window.setTimeout(() => setSettled(value), ms);
    return () => window.clearTimeout(timer);
  }, [value, ms]);
  return settled;
};
