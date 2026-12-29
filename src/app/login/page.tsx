'use client';

import React, { Suspense, useEffect, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import {
  ArrowLeft,
  Eye,
  EyeOff,
  Loader2,
  Lock,
  Mail,
  Smartphone,
  Sparkles,
  User as UserIcon,
} from 'lucide-react';
import { AppShell } from '@/components/AppShell';
import { BrandLogo } from '@/components/BrandLogo';
import { OtpInput } from '@/components/OtpInput';
import { useAuth } from '@/components/AuthContext';
import { useToast } from '@/components/Toast';
import { api, getErrorMessage } from '@/lib/api';

function LoginContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { user, loading, login, loginWithOtp, register } = useAuth();
  const { showToast } = useToast();

  const rawNext = searchParams.get('next') || '';
  const safeNext = rawNext.startsWith('/') && !rawNext.startsWith('//') ? rawNext : '/dashboard';

  const [mode, setMode] = useState<'login' | 'register' | 'forgot'>('login');
  const [loginMethod, setLoginMethod] = useState<'password' | 'otp'>('password');
  const [forgotStep, setForgotStep] = useState<'verify' | 'reset'>('verify');

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [otp, setOtp] = useState('');
  const [resetToken, setResetToken] = useState('');
  const [upiId, setUpiId] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!loading && user) {
      router.replace(safeNext);
    }
  }, [loading, user, router, safeNext]);

  const switchMode = (nextMode: 'login' | 'register' | 'forgot') => {
    setMode(nextMode);
    setError('');
    setOtp('');
    setPassword('');
    setConfirmPassword('');
    if (nextMode === 'forgot') {
      setForgotStep('verify');
      setResetToken('');
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    const trimmedEmail = email.trim();

    if (mode === 'forgot') {
      if (forgotStep === 'verify') {
        if (!trimmedEmail) {
          setError('Please enter your registered email address.');
          return;
        }
        if (otp.length !== 6) {
          setError('Please enter the 6-digit OTP sent to your email.');
          return;
        }

        setSubmitting(true);
        try {
          const { data } = await api.post<{ resetToken: string; message: string }>(
            '/auth/forgot-password/verify-otp',
            { email: trimmedEmail, otp }
          );
          setResetToken(data.resetToken);
          setForgotStep('reset');
          setOtp('');
          setPassword('');
          setConfirmPassword('');
          showToast('OTP verified! Set your new password.');
        } catch (err) {
          setError(getErrorMessage(err, 'OTP verification failed'));
        } finally {
          setSubmitting(false);
        }
        return;
      }

      if (password.length < 6) {
        setError('New password must be at least 6 characters long.');
        return;
      }
      if (password !== confirmPassword) {
        setError('Passwords do not match.');
        return;
      }

      setSubmitting(true);
      try {
        await api.post('/auth/forgot-password/reset', {
          resetToken,
          newPassword: password,
          confirmPassword,
        });
        showToast('Password updated! Please log in.');
        setLoginMethod('password');
        switchMode('login');
      } catch (err) {
        setError(getErrorMessage(err, 'Could not reset password'));
      } finally {
        setSubmitting(false);
      }
      return;
    }

    if (!trimmedEmail) {
      setError('Please enter your email address.');
      return;
    }

    if (mode === 'login' && loginMethod === 'otp') {
      if (otp.length !== 6) {
        setError('Please enter the 6-digit OTP sent to your email.');
        return;
      }
      setSubmitting(true);
      try {
        await loginWithOtp(trimmedEmail, otp);
        showToast('Welcome back!');
        router.replace(safeNext);
      } catch (err) {
        setError(getErrorMessage(err, 'OTP login failed'));
      } finally {
        setSubmitting(false);
      }
      return;
    }

    if (!password) {
      setError('Please enter your password.');
      return;
    }

    if (mode === 'register') {
      if (!name.trim()) {
        setError('Please enter your full name.');
        return;
      }
      if (password.length < 6) {
        setError('Password must be at least 6 characters long.');
        return;
      }
      if (password !== confirmPassword) {
        setError('Passwords do not match.');
        return;
      }
      if (otp.length !== 6) {
        setError('Please verify your email with the 6-digit OTP.');
        return;
      }
    }

    setSubmitting(true);
    try {
      if (mode === 'login') {
        await login(trimmedEmail, password);
        showToast('Welcome back!');
      } else {
        await register({
          name: name.trim(),
          email: trimmedEmail,
          password,
          confirmPassword,
          otp,
          upiId: upiId.trim(),
        });
        showToast('Account created! Welcome to SplitEasy.');
      }
      router.replace(safeNext);
    } catch (err) {
      setError(getErrorMessage(err, 'Authentication failed'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AppShell>
      <div className="flex flex-1 flex-col justify-between bg-white sm:bg-transparent">
        {/* Top Hero Banner */}
        <div className="relative overflow-hidden bg-gradient-to-br from-emerald-600 via-emerald-600 to-teal-700 px-6 pb-14 pt-12 text-white safe-pt">
          <div className="pointer-events-none absolute -right-12 -top-12 h-44 w-44 rounded-full bg-white/10 blur-2xl" />
          <div className="pointer-events-none absolute -bottom-16 -left-10 h-44 w-44 rounded-full bg-teal-300/20 blur-2xl" />

          <div className="relative flex items-center gap-3">
            <div className="rounded-2xl bg-white/15 p-1 shadow-inner backdrop-blur">
              <BrandLogo size={42} />
            </div>
            <div>
              <h1 className="text-2xl font-extrabold tracking-tight">SplitEasy</h1>
              <p className="text-xs font-medium text-emerald-100">
                Group expense splitter &amp; UPI settler
              </p>
            </div>
          </div>

          <div className="relative mt-7 space-y-2">
            <h2 className="text-xl font-bold leading-tight">
              Split group bills without the awkward math.
            </h2>
            <p className="text-sm text-emerald-50/90">
              Track shared trips, flat expenses, and dinners—then settle up with the fewest possible
              UPI transfers.
            </p>
          </div>
        </div>

        {/* Auth Card */}
        <div className="-mt-8 flex-1 rounded-t-3xl bg-white px-6 pb-8 pt-6 shadow-sm">
          {/* Login / Register Toggle (or Forgot Password header) */}
          {mode !== 'forgot' ? (
            <div className="mb-6 grid grid-cols-2 rounded-2xl bg-slate-100 p-1">
              <button
                type="button"
                onClick={() => switchMode('login')}
                className={`rounded-xl py-2.5 text-sm font-semibold transition ${
                  mode === 'login'
                    ? 'bg-white text-emerald-700 shadow-sm'
                    : 'text-slate-500 hover:text-slate-700'
                }`}
              >
                Log In
              </button>
              <button
                type="button"
                onClick={() => switchMode('register')}
                className={`rounded-xl py-2.5 text-sm font-semibold transition ${
                  mode === 'register'
                    ? 'bg-white text-emerald-700 shadow-sm'
                    : 'text-slate-500 hover:text-slate-700'
                }`}
              >
                Register
              </button>
            </div>
          ) : (
            <div className="mb-5">
              <button
                type="button"
                onClick={() => switchMode('login')}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700 hover:text-emerald-800"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                Back to Log In
              </button>
              <h3 className="mt-2 text-lg font-bold text-slate-900">
                {forgotStep === 'verify' ? 'Verify your email' : 'Reset your password'}
              </h3>
              <p className="mt-0.5 text-xs text-slate-500">
                {forgotStep === 'verify'
                  ? 'Enter your email and verify the OTP before creating a new password.'
                  : 'Choose a new password for your SplitEasy account.'}
              </p>
            </div>
          )}

          {mode !== 'forgot' && safeNext.startsWith('/join/') && (
            <div className="mb-4 flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-xs font-medium text-emerald-800">
              <Sparkles className="h-4 w-4 shrink-0 text-emerald-600" />
              Sign in or create an account to automatically join your invited group.
            </div>
          )}

          {error && (
            <div className="mb-4 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-sm text-rose-700">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Password vs Email OTP switcher inside Login mode */}
            {mode === 'login' && (
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setLoginMethod('password');
                    setError('');
                  }}
                  className={`rounded-xl border py-2 text-xs font-semibold transition ${
                    loginMethod === 'password'
                      ? 'border-emerald-300 bg-emerald-50 text-emerald-800'
                      : 'border-slate-200 bg-white text-slate-500 hover:bg-slate-50'
                  }`}
                >
                  Password
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setLoginMethod('otp');
                    setError('');
                  }}
                  className={`rounded-xl border py-2 text-xs font-semibold transition ${
                    loginMethod === 'otp'
                      ? 'border-emerald-300 bg-emerald-50 text-emerald-800'
                      : 'border-slate-200 bg-white text-slate-500 hover:bg-slate-50'
                  }`}
                >
                  Email OTP
                </button>
              </div>
            )}

            {mode === 'register' && (
              <div>
                <label htmlFor="auth-name" className="mb-1.5 block text-sm font-semibold text-slate-700">
                  Full Name
                </label>
                <div className="relative">
                  <UserIcon className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <input
                    id="auth-name"
                    type="text"
                    autoComplete="name"
                    maxLength={80}
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Aarav Sharma"
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 py-3 pl-10 pr-4 text-sm text-slate-900 outline-none transition focus:border-emerald-500 focus:bg-white focus:ring-4 focus:ring-emerald-500/10"
                  />
                </div>
              </div>
            )}

            {/* Email field (shown in login, register, and forgot step 1) */}
            {(mode !== 'forgot' || forgotStep === 'verify') && (
              <div>
                <label htmlFor="auth-email" className="mb-1.5 block text-sm font-semibold text-slate-700">
                  Email Address
                </label>
                <div className="relative">
                  <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <input
                    id="auth-email"
                    type="email"
                    autoComplete="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 py-3 pl-10 pr-4 text-sm text-slate-900 outline-none transition focus:border-emerald-500 focus:bg-white focus:ring-4 focus:ring-emerald-500/10"
                  />
                </div>
              </div>
            )}

            {/* Email OTP field for Register, Login via OTP, and Forgot Password step 1 */}
            {mode === 'register' && (
              <OtpInput
                email={email}
                purpose="REGISTER"
                value={otp}
                onChange={setOtp}
                onError={setError}
                onSent={(msg) => showToast(msg)}
                disabled={submitting}
              />
            )}

            {mode === 'login' && loginMethod === 'otp' && (
              <OtpInput
                email={email}
                purpose="LOGIN"
                value={otp}
                onChange={setOtp}
                onError={setError}
                onSent={(msg) => showToast(msg)}
                disabled={submitting}
              />
            )}

            {mode === 'forgot' && forgotStep === 'verify' && (
              <OtpInput
                email={email}
                purpose="FORGOT_PASSWORD"
                value={otp}
                onChange={setOtp}
                onError={setError}
                onSent={(msg) => showToast(msg)}
                disabled={submitting}
              />
            )}

            {/* Password field */}
            {((mode === 'login' && loginMethod === 'password') ||
              mode === 'register' ||
              (mode === 'forgot' && forgotStep === 'reset')) && (
              <div>
                <div className="mb-1.5 flex items-center justify-between">
                  <label htmlFor="auth-password" className="block text-sm font-semibold text-slate-700">
                    {mode === 'forgot' ? 'New Password' : 'Password'}
                  </label>
                  {mode === 'login' && (
                    <button
                      type="button"
                      onClick={() => switchMode('forgot')}
                      className="text-xs font-semibold text-emerald-700 hover:text-emerald-800"
                    >
                      Forgot password?
                    </button>
                  )}
                </div>
                <div className="relative">
                  <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <input
                    id="auth-password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder={mode === 'login' ? 'Enter your password' : 'Minimum 6 characters'}
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 py-3 pl-10 pr-11 text-sm text-slate-900 outline-none transition focus:border-emerald-500 focus:bg-white focus:ring-4 focus:ring-emerald-500/10"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 rounded-lg p-1 text-slate-400 transition hover:text-slate-600"
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>
            )}

            {/* Confirm Password field (Register & Forgot Password step 2) */}
            {(mode === 'register' || (mode === 'forgot' && forgotStep === 'reset')) && (
              <div>
                <label
                  htmlFor="auth-confirm-password"
                  className="mb-1.5 block text-sm font-semibold text-slate-700"
                >
                  Confirm Password
                </label>
                <div className="relative">
                  <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <input
                    id="auth-confirm-password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="new-password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Re-enter your password"
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 py-3 pl-10 pr-4 text-sm text-slate-900 outline-none transition focus:border-emerald-500 focus:bg-white focus:ring-4 focus:ring-emerald-500/10"
                  />
                </div>
              </div>
            )}

            {mode === 'register' && (
              <div>
                <label htmlFor="auth-upi" className="mb-1.5 block text-sm font-semibold text-slate-700">
                  UPI ID <span className="font-normal text-slate-400">(optional)</span>
                </label>
                <div className="relative">
                  <Smartphone className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <input
                    id="auth-upi"
                    type="text"
                    maxLength={100}
                    value={upiId}
                    onChange={(e) => setUpiId(e.target.value)}
                    placeholder="aarav@okicici"
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 py-3 pl-10 pr-4 text-sm text-slate-900 outline-none transition focus:border-emerald-500 focus:bg-white focus:ring-4 focus:ring-emerald-500/10"
                  />
                </div>
                <p className="mt-1 text-[11px] text-slate-500">
                  You can add or edit this anytime from your profile.
                </p>
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="mt-2 flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 py-3.5 text-sm font-bold text-white shadow-md shadow-emerald-600/20 transition hover:from-emerald-700 hover:to-teal-700 disabled:opacity-60"
            >
              {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
              {submitting
                ? mode === 'forgot'
                  ? forgotStep === 'verify'
                    ? 'Verifying OTP...'
                    : 'Resetting password...'
                  : mode === 'login'
                    ? 'Signing in...'
                    : 'Creating account...'
                : mode === 'forgot'
                  ? forgotStep === 'verify'
                    ? 'Verify OTP'
                    : 'Reset Password'
                  : mode === 'login'
                    ? loginMethod === 'otp'
                      ? 'Verify OTP & Log In'
                      : 'Log In to SplitEasy'
                    : 'Verify OTP & Create Account'}
            </button>
          </form>

          <p className="mt-6 text-center text-xs text-slate-400">
            Install SplitEasy to your home screen for a fast, app-like experience.
          </p>
          <div className="mt-4 flex items-center justify-center gap-4 text-xs font-medium text-slate-500">
            <Link href="/" className="hover:text-emerald-700">
              Home
            </Link>
            <Link href="/about" className="hover:text-emerald-700">
              About
            </Link>
            <Link href="/privacy-policy" className="hover:text-emerald-700">
              Privacy
            </Link>
            <Link href="/contact" className="hover:text-emerald-700">
              Contact
            </Link>
          </div>
        </div>
      </div>
    </AppShell>
  );
}

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-dvh items-center justify-center">
          <Loader2 className="h-6 w-6 animate-spin text-emerald-600" />
        </div>
      }
    >
      <LoginContent />
    </Suspense>
  );
}
