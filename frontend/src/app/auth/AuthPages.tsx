import React, { useEffect, useRef, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { api, ApiError } from '../lib/api';
import { PASSWORD_HINT, checkPassword } from '../lib/password';
import { ME_KEY, enterSession, queryClient } from '../lib/queries';
import type { User } from '../lib/types';
import { useForm } from '../lib/useForm';
import { Button, FormError, PasswordField, TextField, toast } from '../ui';
import { AuthHeading, AuthLink } from './AuthLayout';

const badEmail = (email: string) => !/^\S+@\S+\.\S+$/.test(email.trim()) && 'Enter a valid email address.';
const Foot: React.FC<{ children: React.ReactNode }> = ({ children }) => <p className="mt-7 text-center text-[14px] text-mid">{children}</p>;

/** The second step for people who turned on two-step login. */
const CodeStep: React.FC<{ onRestart: (message?: string) => void }> = ({ onRestart }) => {
  const [recovery, setRecovery] = useState(false);
  const form = useForm({ code: '' });
  const submit = form.submit(
    (v) => ({ code: !v.code.trim() && 'Enter the code.' }),
    async (v) => {
      try {
        enterSession((await api.post<{ user: User }>('/auth/login/code', { code: v.code })).user);
      } catch (err) {
        if (err instanceof ApiError && err.status === 401) onRestart(err.message);
        else throw err;
      }
    }
  );
  const swap = () => {
    setRecovery(!recovery);
    form.setValues({ code: '' });
  };
  return (
    <>
      <AuthHeading title="Enter your code">
        {recovery ? 'Type one of the recovery codes that you saved. Each works once.' : 'Open your authenticator app and type the 6 digits for VYNQRO.'}
      </AuthHeading>
      <form onSubmit={submit} noValidate className="space-y-4">
        <TextField
          key={String(recovery)} label={recovery ? 'Recovery code' : 'Code'} autoComplete="one-time-code" autoFocus
          inputMode={recovery ? 'text' : 'numeric'} maxLength={recovery ? 24 : 7} value={form.values.code} onChange={form.set('code')} error={form.errors.code}
        />
        <FormError>{form.formError}</FormError>
        <Button type="submit" variant="primary" busy={form.busy} className="w-full">Log in</Button>
        <Button variant="ghost" onClick={swap} className="w-full">{recovery ? 'Use the authenticator app' : 'Use a recovery code'}</Button>
      </form>
      <Foot><button type="button" onClick={() => onRestart()} className="rounded font-medium text-iris-soft transition-colors hover:text-hi">Back to log in</button></Foot>
    </>
  );
};

const RESEND_WAIT = 30;

/** Types the code that was sent to the address, after signing up or logging in. */
const EmailCodeStep: React.FC<{ email: string; back: string; onRestart: (message?: string) => void }> = ({ email, back, onRestart }) => {
  const [wait, setWait] = useState(RESEND_WAIT);
  const form = useForm({ code: '' });
  useEffect(() => {
    if (!wait) return undefined;
    const timer = window.setTimeout(() => setWait(wait - 1), 1000);
    return () => window.clearTimeout(timer);
  }, [wait]);
  const restartIfExpired = (err: unknown) => {
    if (!(err instanceof ApiError) || err.status !== 401) return false;
    onRestart(err.message);
    return true;
  };
  const submit = form.submit(
    (v) => ({ code: !/^\d{3}\s?\d{3}$/.test(v.code.trim()) && 'Enter the 6 digits from the email.' }),
    async (v) => {
      try {
        enterSession((await api.post<{ user: User }>('/auth/login/email-code', { code: v.code })).user);
      } catch (err) {
        if (!restartIfExpired(err)) throw err;
      }
    }
  );
  const resend = async () => {
    setWait(RESEND_WAIT);
    try {
      await api.post('/auth/login/email-code/send');
      form.setValues({ code: '' });
      toast.success('New code sent');
    } catch (err) {
      if (!restartIfExpired(err)) toast.error(err);
    }
  };
  return (
    <>
      <AuthHeading title="Check your email">
        We sent a 6-digit code to <span className="break-all font-medium text-hi">{email}</span>. It works for 10 minutes. If you can’t find it, look in your spam folder.
      </AuthHeading>
      <form onSubmit={submit} noValidate className="space-y-4">
        <TextField label="Code" autoComplete="one-time-code" autoFocus inputMode="numeric" maxLength={7} value={form.values.code} onChange={form.set('code')} error={form.errors.code} />
        <FormError>{form.formError}</FormError>
        <Button type="submit" variant="primary" busy={form.busy} className="w-full">Continue</Button>
        <Button variant="ghost" onClick={() => void resend()} disabled={wait > 0} className="w-full">{wait ? `Send a new code in ${wait}s` : 'Send a new code'}</Button>
      </form>
      <Foot><button type="button" onClick={() => onRestart()} className="rounded font-medium text-iris-soft transition-colors hover:text-hi">{back}</button></Foot>
    </>
  );
};

export const LoginPage: React.FC = () => {
  const [step, setStep] = useState<'password' | 'app' | 'email'>('password');
  const [notice, setNotice] = useState('');
  const form = useForm({ email: '', password: '' });
  const { values, set, errors } = form;
  // The layout moves on by itself once the session holds a user.
  const submit = form.submit(
    (v) => ({ email: badEmail(v.email), password: !v.password && 'Enter your password.' }),
    async (v) => {
      setNotice('');
      const { user, needsEmailCode } = await api.post<{ user?: User; needsCode?: boolean; needsEmailCode?: boolean }>('/auth/login', { ...v, email: v.email.trim() });
      if (user) enterSession(user);
      else {
        form.setValues((x) => ({ ...x, password: '' }));
        setStep(needsEmailCode ? 'email' : 'app');
      }
    }
  );
  const restart = (message = '') => {
    setNotice(message);
    setStep('password');
  };
  if (step === 'app') return <CodeStep onRestart={restart} />;
  if (step === 'email') return <EmailCodeStep email={values.email.trim()} back="Back to log in" onRestart={restart} />;
  return (
    <>
      <AuthHeading title="Welcome back">Log in to see where your money stands.</AuthHeading>
      <form onSubmit={submit} noValidate className="space-y-4">
        <TextField label="Email" type="email" autoComplete="email" inputMode="email" value={values.email} onChange={set('email')} error={errors.email} />
        <PasswordField label="Password" autoComplete="current-password" value={values.password} onChange={set('password')} error={errors.password} />
        <div className="text-right text-[13px]"><AuthLink to="/forgot-password">Forgot your password?</AuthLink></div>
        <FormError>{form.formError || notice}</FormError>
        <Button type="submit" variant="primary" busy={form.busy} className="w-full">Log in</Button>
      </form>
      <Foot>New to VYNQRO? <AuthLink to="/signup">Create an account</AuthLink></Foot>
    </>
  );
};

export const RegisterPage: React.FC = () => {
  const [needsCode, setNeedsCode] = useState(false);
  const [notice, setNotice] = useState('');
  const form = useForm({ name: '', email: '', password: '' });
  const { values, set, errors } = form;
  const submit = form.submit(
    (v) => ({ name: !v.name.trim() && 'Enter your name.', email: badEmail(v.email), password: checkPassword(v.password) }),
    async (v) => {
      setNotice('');
      const { user } = await api.post<{ user?: User; needsEmailCode?: boolean }>('/auth/register', { ...v, name: v.name.trim(), email: v.email.trim() });
      if (user) enterSession(user);
      else setNeedsCode(true);
    }
  );
  if (needsCode) {
    return <EmailCodeStep email={values.email.trim()} back="Use another email" onRestart={(message = '') => { setNotice(message); setNeedsCode(false); }} />;
  }
  return (
    <>
      <AuthHeading title="Create your account">Your accounts, spending and goals in one calm place.</AuthHeading>
      <form onSubmit={submit} noValidate className="space-y-4">
        <TextField label="Name" autoComplete="name" maxLength={60} value={values.name} onChange={set('name')} error={errors.name} />
        <TextField label="Email" type="email" autoComplete="email" inputMode="email" value={values.email} onChange={set('email')} error={errors.email} />
        <PasswordField label="Password" autoComplete="new-password" value={values.password} onChange={set('password')} error={errors.password} hint={PASSWORD_HINT} />
        <FormError>{form.formError || notice}</FormError>
        <Button type="submit" variant="primary" busy={form.busy} className="w-full">Create account</Button>
        <p className="text-center text-[12.5px] leading-relaxed text-low">By continuing you agree to the <AuthLink to="/terms">terms</AuthLink> and <AuthLink to="/privacy">privacy policy</AuthLink>.</p>
      </form>
      <Foot>Already have an account? <AuthLink to="/login">Log in</AuthLink></Foot>
    </>
  );
};

export const ForgotPasswordPage: React.FC = () => {
  const [sent, setSent] = useState('');
  const form = useForm({ email: '' });
  const submit = form.submit(
    (v) => ({ email: badEmail(v.email) }),
    async (v) => setSent((await api.post<{ message: string }>('/auth/forgot-password', { email: v.email.trim() })).message)
  );
  return (
    <>
      <AuthHeading title={sent ? 'Check your email' : 'Reset your password'}>{sent || 'Enter your email and we will send you a link to choose a new one.'}</AuthHeading>
      {!sent && (
        <form onSubmit={submit} noValidate className="space-y-4">
          <TextField label="Email" type="email" autoComplete="email" inputMode="email" value={form.values.email} onChange={form.set('email')} error={form.errors.email} />
          <FormError>{form.formError}</FormError>
          <Button type="submit" variant="primary" busy={form.busy} className="w-full">Send reset link</Button>
        </form>
      )}
      <Foot><AuthLink to="/login">Back to log in</AuthLink></Foot>
    </>
  );
};

export const ResetPasswordPage: React.FC = () => {
  const token = useSearchParams()[0].get('token') || '';
  const navigate = useNavigate();
  const form = useForm({ password: '', repeat: '' });
  const { values, set, errors } = form;
  const submit = form.submit(
    (v) => ({ password: checkPassword(v.password), repeat: v.repeat !== v.password && 'The two passwords do not match.' }),
    async (v) => {
      await api.post('/auth/reset-password', { token, password: v.password });
      toast.success('Password changed. You can log in now.');
      navigate('/login', { replace: true });
    }
  );
  if (!token) {
    return (
      <>
        <AuthHeading title="This link is not complete">Open the full link from your email, or ask for a new one.</AuthHeading>
        <Foot><AuthLink to="/forgot-password">Request a new link</AuthLink></Foot>
      </>
    );
  }
  return (
    <>
      <AuthHeading title="Choose a new password">You will be signed out on every device.</AuthHeading>
      <form onSubmit={submit} noValidate className="space-y-4">
        <PasswordField label="New password" autoComplete="new-password" value={values.password} onChange={set('password')} error={errors.password} hint={PASSWORD_HINT} />
        <PasswordField label="Repeat new password" autoComplete="new-password" value={values.repeat} onChange={set('repeat')} error={errors.repeat} />
        <FormError>{form.formError}</FormError>
        <Button type="submit" variant="primary" busy={form.busy} className="w-full">Save new password</Button>
      </form>
    </>
  );
};

/** Opened from the confirmation email, signed in or not. */
export const VerifyEmailPage: React.FC = () => {
  const token = useSearchParams()[0].get('token') || '';
  const [result, setResult] = useState<{ ok: boolean; text: string } | null>(null);
  const sent = useRef(false);
  useEffect(() => {
    if (sent.current) return; // the link works only once
    sent.current = true;
    api.post('/auth/verify-email', { token }).then(
      () => {
        void queryClient.invalidateQueries({ queryKey: ME_KEY });
        setResult({ ok: true, text: 'Thank you. Your email address is confirmed.' });
      },
      (err: Error) => setResult({ ok: false, text: err.message })
    );
  }, [token]);
  return (
    <>
      <AuthHeading title={!result ? 'One moment' : result.ok ? 'Email confirmed' : 'This link does not work'}>{result?.text || 'Confirming your email address.'}</AuthHeading>
      <Foot><AuthLink to="/dashboard">Continue to VYNQRO</AuthLink></Foot>
    </>
  );
};
