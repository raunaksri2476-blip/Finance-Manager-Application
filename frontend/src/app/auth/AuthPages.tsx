import React, { useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { api } from '../lib/api';
import { checkPassword } from '../lib/password';
import { enterSession } from '../lib/queries';
import type { User } from '../lib/types';
import { useForm } from '../lib/useForm';
import { Button, FormError, PasswordField, TextField, toast } from '../ui';
import { AuthHeading, AuthLink } from './AuthLayout';

const badEmail = (email: string) => !/^\S+@\S+\.\S+$/.test(email.trim()) && 'Enter a valid email address.';
const Foot: React.FC<{ children: React.ReactNode }> = ({ children }) => <p className="mt-7 text-center text-[14px] text-mid">{children}</p>;

export const LoginPage: React.FC = () => {
  const form = useForm({ email: '', password: '' });
  const { values, set, errors } = form;
  // The layout moves on by itself once the session holds a user.
  const submit = form.submit(
    (v) => ({ email: badEmail(v.email), password: !v.password && 'Enter your password.' }),
    async (v) => enterSession((await api.post<{ user: User }>('/auth/login', { ...v, email: v.email.trim() })).user)
  );
  return (
    <>
      <AuthHeading title="Welcome back">Log in to see where your money stands.</AuthHeading>
      <form onSubmit={submit} noValidate className="space-y-4">
        <TextField label="Email" type="email" autoComplete="email" inputMode="email" value={values.email} onChange={set('email')} error={errors.email} />
        <PasswordField label="Password" autoComplete="current-password" value={values.password} onChange={set('password')} error={errors.password} />
        <div className="text-right text-[13px]"><AuthLink to="/forgot-password">Forgot your password?</AuthLink></div>
        <FormError>{form.formError}</FormError>
        <Button type="submit" variant="primary" busy={form.busy} className="w-full">Log in</Button>
      </form>
      <Foot>New to VYNQRO? <AuthLink to="/signup">Create an account</AuthLink></Foot>
    </>
  );
};

export const RegisterPage: React.FC = () => {
  const form = useForm({ name: '', email: '', password: '' });
  const { values, set, errors } = form;
  const submit = form.submit(
    (v) => ({ name: !v.name.trim() && 'Enter your name.', email: badEmail(v.email), password: checkPassword(v.password) }),
    async (v) => enterSession((await api.post<{ user: User }>('/auth/register', { ...v, name: v.name.trim(), email: v.email.trim() })).user)
  );
  return (
    <>
      <AuthHeading title="Create your account">Your accounts, spending and goals in one calm place.</AuthHeading>
      <form onSubmit={submit} noValidate className="space-y-4">
        <TextField label="Name" autoComplete="name" maxLength={60} value={values.name} onChange={set('name')} error={errors.name} />
        <TextField label="Email" type="email" autoComplete="email" inputMode="email" value={values.email} onChange={set('email')} error={errors.email} />
        <PasswordField label="Password" autoComplete="new-password" value={values.password} onChange={set('password')} error={errors.password} hint="At least 8 characters with a letter and a number." />
        <FormError>{form.formError}</FormError>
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
        <PasswordField label="New password" autoComplete="new-password" value={values.password} onChange={set('password')} error={errors.password} hint="At least 8 characters with a letter and a number." />
        <PasswordField label="Repeat new password" autoComplete="new-password" value={values.repeat} onChange={set('repeat')} error={errors.repeat} />
        <FormError>{form.formError}</FormError>
        <Button type="submit" variant="primary" busy={form.busy} className="w-full">Save new password</Button>
      </form>
    </>
  );
};
