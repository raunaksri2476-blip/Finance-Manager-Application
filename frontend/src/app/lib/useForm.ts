import { useState } from 'react';
import { ApiError } from './api';

/**
 * State of one form: values, a message per field, and a guard against sending
 * twice. Messages from the server land on the field they belong to.
 */
export const useForm = <T extends object>(initial: T) => {
  const [values, setValues] = useState(initial);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState('');
  const [busy, setBusy] = useState(false);

  const set = <K extends keyof T>(key: K) => (value: T[K]) => {
    setValues((v) => ({ ...v, [key]: value }));
    setErrors((e) => (e[key as string] ? { ...e, [key as string]: '' } : e));
  };

  /** `check` returns messages by field; `send` runs only when there are none. */
  const submit = (check: (v: T) => Record<string, string | false | undefined>, send: (v: T) => Promise<unknown>) =>
    async (event?: React.FormEvent) => {
      event?.preventDefault();
      if (busy) return;
      const found = Object.fromEntries(Object.entries(check(values)).filter(([, m]) => m)) as Record<string, string>;
      setErrors(found);
      setFormError('');
      if (Object.keys(found).length) return;
      setBusy(true);
      try {
        await send(values);
      } catch (err) {
        const fields = err instanceof ApiError ? err.fields : {};
        const known = Object.fromEntries(Object.entries(fields).filter(([k]) => k in values));
        setErrors(known);
        if (!Object.keys(known).length) setFormError(err instanceof Error ? err.message : 'Something went wrong. Please try again.');
      } finally {
        setBusy(false);
      }
    };

  return { values, setValues, set, errors, formError, busy, submit };
};
