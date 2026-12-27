import React, { useMemo, useState } from 'react';
import { ShieldCheck } from 'lucide-react';
import qrcode from 'qrcode-generator';
import { api, saveBlob } from '../lib/api';
import { ME_KEY, queryClient, useUser } from '../lib/queries';
import type { User } from '../lib/types';
import { useForm } from '../lib/useForm';
import { Button, Card, Dialog, FormError, PasswordField, TextField, toast } from '../ui';

const saveUser = (user: User) => {
  queryClient.setQueryData(ME_KEY, user);
  void queryClient.invalidateQueries({ queryKey: ['notifications'] });
};

/** Drawn in the browser, so the key is never sent to a picture service. */
const QrCode: React.FC<{ text: string }> = ({ text }) => {
  const { size, path } = useMemo(() => {
    const code = qrcode(0, 'M');
    code.addData(text);
    code.make();
    const count = code.getModuleCount();
    let d = '';
    for (let y = 0; y < count; y += 1) for (let x = 0; x < count; x += 1) if (code.isDark(y, x)) d += `M${x} ${y}h1v1h-1z`;
    return { size: count, path: d };
  }, [text]);
  return (
    <svg viewBox={`-4 -4 ${size + 8} ${size + 8}`} role="img" aria-label="QR code for your authenticator app" shapeRendering="crispEdges" className="mx-auto h-[188px] w-[188px] rounded-xl bg-white">
      <path d={path} fill="#08090B" />
    </svg>
  );
};

const Actions: React.FC<{ onCancel: () => void; busy: boolean; label: string; danger?: boolean }> = ({ onCancel, busy, label, danger }) => (
  <div className="flex flex-col-reverse gap-2.5 sm:flex-row sm:justify-end">
    <Button onClick={onCancel}>Cancel</Button>
    <Button type="submit" variant={danger ? 'danger' : 'primary'} busy={busy}>{label}</Button>
  </div>
);

const PasswordStep: React.FC<{ onReady: (setup: { secret: string; link: string }) => void; onCancel: () => void }> = ({ onReady, onCancel }) => {
  const form = useForm({ password: '' });
  const submit = form.submit(
    (v) => ({ password: !v.password && 'Enter your password.' }),
    async (v) => onReady(await api.post('/auth/mfa/setup', v))
  );
  return (
    <form onSubmit={submit} noValidate className="space-y-4">
      <PasswordField label="Your password" autoComplete="current-password" value={form.values.password} onChange={form.set('password')} error={form.errors.password} data-autofocus />
      <FormError>{form.formError}</FormError>
      <Actions onCancel={onCancel} busy={form.busy} label="Continue" />
    </form>
  );
};

const ScanStep: React.FC<{ setup: { secret: string; link: string }; onDone: (codes: string[]) => void; onCancel: () => void }> = ({ setup, onDone, onCancel }) => {
  const form = useForm({ code: '' });
  const submit = form.submit(
    (v) => ({ code: !/^\d{3}\s?\d{3}$/.test(v.code.trim()) && 'Enter the 6 digits from the app.' }),
    async (v) => {
      const { user, recoveryCodes } = await api.post<{ user: User; recoveryCodes: string[] }>('/auth/mfa/enable', v);
      onDone(recoveryCodes);
      saveUser(user);
    }
  );
  return (
    <form onSubmit={submit} noValidate className="space-y-4">
      <QrCode text={setup.link} />
      <p className="text-center text-[13px] leading-relaxed text-mid">
        Can’t scan it? Type this key into the app:
        <span className="app-num mt-1.5 block select-all break-all font-medium text-hi">{setup.secret.match(/.{1,4}/g)?.join(' ')}</span>
      </p>
      <TextField label="Code from the app" inputMode="numeric" autoComplete="one-time-code" maxLength={7} value={form.values.code} onChange={form.set('code')} error={form.errors.code} data-autofocus />
      <FormError>{form.formError}</FormError>
      <Actions onCancel={onCancel} busy={form.busy} label="Turn on" />
    </form>
  );
};

const RecoveryStep: React.FC<{ codes: string[]; onDone: () => void }> = ({ codes, onDone }) => (
  <div className="space-y-4">
    <ul className="app-num grid gap-x-6 gap-y-2 rounded-xl border border-line bg-white/[0.03] p-4 text-[13.5px] sm:grid-cols-2">
      {codes.map((c) => <li key={c} className="select-all">{c}</li>)}
    </ul>
    <p className="text-[13px] leading-relaxed text-mid">Each code works once if you lose your phone. They are not shown again, and without them or the app nobody can open your account.</p>
    <div className="flex flex-col-reverse gap-2.5 sm:flex-row sm:justify-end">
      <Button onClick={() => saveBlob(new Blob([`VYNQRO recovery codes\n\n${codes.join('\n')}\n`], { type: 'text/plain' }), 'vynqro-recovery-codes.txt')}>Download</Button>
      <Button variant="primary" onClick={onDone}>I saved them</Button>
    </div>
  </div>
);

const TurnOffForm: React.FC<{ onDone: () => void }> = ({ onDone }) => {
  const form = useForm({ password: '', code: '' });
  const submit = form.submit(
    (v) => ({ password: !v.password && 'Enter your password.', code: !v.code.trim() && 'Enter the code.' }),
    async (v) => {
      saveUser((await api.post<{ user: User }>('/auth/mfa/disable', v)).user);
      toast.success('Two-step login is off');
      onDone();
    }
  );
  return (
    <form onSubmit={submit} noValidate className="space-y-4">
      <PasswordField label="Your password" autoComplete="current-password" value={form.values.password} onChange={form.set('password')} error={form.errors.password} data-autofocus />
      <TextField label="Code from the app, or a recovery code" autoComplete="one-time-code" maxLength={24} value={form.values.code} onChange={form.set('code')} error={form.errors.code} />
      <FormError>{form.formError}</FormError>
      <Actions onCancel={onDone} busy={form.busy} label="Turn off" danger />
    </form>
  );
};

type Step = { name: 'password' | 'off' } | { name: 'scan'; secret: string; link: string } | { name: 'codes'; codes: string[] };

const TITLES: Record<Step['name'], [string, string]> = {
  password: ['Turn on two-step login', 'You need an authenticator app, such as Google Authenticator, Microsoft Authenticator or 1Password.'],
  scan: ['Scan this with your app', 'Then type the 6 digits that it shows.'],
  codes: ['Save your recovery codes', 'Two-step login is on. Other devices were signed out.'],
  off: ['Turn off two-step login?', 'Your password alone will open your account again.']
};

export const TwoStepSection: React.FC = () => {
  const { mfaEnabled, emailCodes } = useUser();
  const explanation = mfaEnabled
    ? 'Logging in needs your password and a code from your app.'
    : emailCodes
      ? 'Logging in needs your password and a code that we email you. An authenticator app is safer still, and works without email.'
      : 'Protects your account even if somebody learns your password.';
  const [open, setOpen] = useState(false);
  const [step, setStep] = useState<Step>({ name: 'password' });
  const start = (name: 'password' | 'off') => {
    setStep({ name });
    setOpen(true);
  };
  const close = () => setOpen(false);
  const [title, description] = TITLES[step.name];
  return (
    <>
      <Card order={2} className="flex flex-wrap items-center justify-between gap-4">
        <div className="min-w-0 max-w-[460px]">
          <h2 className="vq-display flex items-center gap-2 text-[16px]">
            Two-step login
            {(mfaEnabled || emailCodes) && <span className="inline-flex items-center gap-1 text-[12.5px] font-medium text-mint"><ShieldCheck className="h-4 w-4" /> {mfaEnabled ? 'On' : 'On, by email'}</span>}
          </h2>
          <p className="mt-1 text-[13.5px] text-mid">{explanation}</p>
        </div>
        {mfaEnabled ? <Button onClick={() => start('off')}>Turn off</Button> : <Button variant="primary" onClick={() => start('password')}>{emailCodes ? 'Use an app' : 'Turn on'}</Button>}
      </Card>
      <Dialog open={open} onClose={close} title={title} description={description} size="sm">
        {step.name === 'password' && <PasswordStep onReady={(s) => setStep({ name: 'scan', ...s })} onCancel={close} />}
        {step.name === 'scan' && <ScanStep setup={step} onDone={(codes) => setStep({ name: 'codes', codes })} onCancel={close} />}
        {step.name === 'codes' && <RecoveryStep codes={step.codes} onDone={close} />}
        {step.name === 'off' && <TurnOffForm onDone={close} />}
      </Dialog>
    </>
  );
};

const ChangeEmailForm: React.FC<{ onDone: () => void }> = ({ onDone }) => {
  const form = useForm({ email: '', password: '' });
  const submit = form.submit(
    (v) => ({ email: !/^\S+@\S+\.\S+$/.test(v.email.trim()) && 'Enter a valid email address.', password: !v.password && 'Enter your password.' }),
    async (v) => {
      saveUser((await api.put<{ user: User }>('/auth/email', { ...v, email: v.email.trim() })).user);
      toast.success('Email changed. Other devices are signed out.');
      onDone();
    }
  );
  return (
    <form onSubmit={submit} noValidate className="space-y-4">
      <TextField label="New email" type="email" inputMode="email" autoComplete="email" value={form.values.email} onChange={form.set('email')} error={form.errors.email} data-autofocus />
      <PasswordField label="Your password" autoComplete="current-password" value={form.values.password} onChange={form.set('password')} error={form.errors.password} />
      <FormError>{form.formError}</FormError>
      <Actions onCancel={onDone} busy={form.busy} label="Change email" />
    </form>
  );
};

export const EmailSection: React.FC = () => {
  const user = useUser();
  const [changing, setChanging] = useState(false);
  const [sent, setSent] = useState(false);
  const send = async () => {
    setSent(true);
    try {
      await api.post('/auth/verify-email/send');
      toast.success('Confirmation email sent');
    } catch (err) {
      setSent(false);
      toast.error(err);
    }
  };
  return (
    <>
      <Card order={2} className="flex flex-wrap items-center justify-between gap-4">
        <div className="min-w-0">
          <h2 className="vq-display text-[16px]">Email</h2>
          <p className="mt-1 break-all text-[13.5px] text-mid">
            {user.email}
            {user.emailVerified && <span className="ml-2 text-mint">Confirmed</span>}
          </p>
          {user.canVerifyEmail && <p className="mt-1 text-[13.5px] text-mid">Once it is confirmed, logging in also asks for a code that we send there.</p>}
        </div>
        <div className="flex flex-wrap gap-2.5">
          {user.canVerifyEmail && <Button onClick={() => void send()} disabled={sent}>{sent ? 'Email sent' : 'Confirm email'}</Button>}
          <Button onClick={() => setChanging(true)}>Change email</Button>
        </div>
      </Card>
      <Dialog open={changing} onClose={() => setChanging(false)} title="Change your email" description="You log in with this address." size="sm">
        <ChangeEmailForm onDone={() => setChanging(false)} />
      </Dialog>
    </>
  );
};
