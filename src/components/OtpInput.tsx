'use client';

import React, { useEffect, useState } from 'react';
import { Loader2, MailCheck } from 'lucide-react';
import { api, getErrorMessage } from '@/lib/api';

export type OtpPurpose = 'REGISTER' | 'LOGIN' | 'FORGOT_PASSWORD' | 'PROFILE_UPDATE';

interface OtpInputProps {
  email: string;
  purpose: OtpPurpose;
  value: string;
  onChange: (otp: string) => void;
  onError?: (message: string) => void;
  onSent?: (message: string) => void;
  disabled?: boolean;
  label?: string;
}

export function OtpInput({
  email,
  purpose,
  value,
  onChange,
  onError,
  onSent,
  disabled = false,
  label = 'Email OTP',
}: OtpInputProps) {
  const [sending, setSending] = useState(false);
  const [cooldown, setCooldown] = useState(0);
  const [sentHint, setSentHint] = useState('');

  useEffect(() => {
    if (cooldown <= 0) return;
    const timer = window.setInterval(() => {
      setCooldown((prev) => (prev <= 1 ? 0 : prev - 1));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [cooldown]);

  const handleSendOtp = async () => {
    const trimmedEmail = email.trim();
    if (purpose !== 'PROFILE_UPDATE') {
      if (!trimmedEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
        onError?.('Please enter a valid email address before requesting an OTP.');
        return;
      }
    }

    setSending(true);
    onError?.('');
    try {
      const payload = purpose === 'PROFILE_UPDATE' ? { purpose } : { email: trimmedEmail, purpose };
      const { data } = await api.post<{ message: string; cooldownSeconds?: number }>(
        '/auth/send-otp',
        payload
      );
      setCooldown(data.cooldownSeconds || 60);
      setSentHint(data.message || `OTP sent to ${trimmedEmail}`);
      onSent?.(data.message || 'OTP sent to your email.');
    } catch (err: unknown) {
      const retryAfter = (err as { response?: { data?: { retryAfter?: number } } })?.response?.data
        ?.retryAfter;
      if (typeof retryAfter === 'number' && retryAfter > 0) {
        setCooldown(retryAfter);
      }
      onError?.(getErrorMessage(err, 'Could not send OTP.'));
    } finally {
      setSending(false);
    }
  };

  return (
    <div>
      <label htmlFor={`otp-${purpose}`} className="mb-1.5 block text-sm font-semibold text-slate-700">
        {label}
      </label>
      <div className="flex gap-2">
        <div className="relative flex-1">
          <MailCheck className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            id={`otp-${purpose}`}
            type="text"
            inputMode="numeric"
            autoComplete="one-time-code"
            maxLength={6}
            value={value}
            disabled={disabled}
            onChange={(e) => onChange(e.target.value.replace(/\D/g, '').slice(0, 6))}
            placeholder="6-digit OTP"
            className="w-full rounded-xl border border-slate-200 bg-slate-50 py-3 pl-10 pr-3 text-sm font-semibold tracking-widest text-slate-900 outline-none transition placeholder:font-normal placeholder:tracking-normal focus:border-emerald-500 focus:bg-white focus:ring-4 focus:ring-emerald-500/10 disabled:opacity-60"
          />
        </div>
        <button
          type="button"
          disabled={disabled || sending || cooldown > 0}
          onClick={handleSendOtp}
          className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-3 text-xs font-bold text-emerald-800 transition hover:bg-emerald-100 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {sending && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
          {sending ? 'Sending...' : cooldown > 0 ? `Resend (${cooldown}s)` : sentHint ? 'Resend OTP' : 'Send OTP'}
        </button>
      </div>
      {sentHint && (
        <p className="mt-1 text-[11px] text-emerald-700">{sentHint} (valid for 5 min)</p>
      )}
    </div>
  );
}
