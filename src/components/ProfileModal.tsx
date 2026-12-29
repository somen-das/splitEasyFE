'use client';

import React, { useEffect, useState } from 'react';
import { Loader2, LogOut, Smartphone, User as UserIcon } from 'lucide-react';
import { Modal } from '@/components/Modal';
import { OtpInput } from '@/components/OtpInput';
import { useAuth } from '@/components/AuthContext';
import { useToast } from '@/components/Toast';
import { getErrorMessage } from '@/lib/api';

interface ProfileModalProps {
  open: boolean;
  onClose: () => void;
  onSaved?: () => void;
  onLogout?: () => void;
}

export function ProfileModal({ open, onClose, onSaved, onLogout }: ProfileModalProps) {
  const { user, updateProfile, logout } = useAuth();
  const { showToast } = useToast();
  const [name, setName] = useState('');
  const [upiId, setUpiId] = useState('');
  const [otp, setOtp] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (open && user) {
      setName(user.name || '');
      setUpiId(user.upiId || '');
      setOtp('');
      setError('');
    }
  }, [open, user]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedName = name.trim();
    const trimmedUpi = upiId.trim();

    if (!trimmedName) {
      setError('Name cannot be empty.');
      return;
    }
    if (user && trimmedName === user.name && trimmedUpi === (user.upiId || '')) {
      setError('No changes to save.');
      return;
    }
    if (otp.length !== 6) {
      setError('Please verify your email with the 6-digit OTP to save changes.');
      return;
    }

    setSaving(true);
    setError('');
    try {
      await updateProfile({ name: trimmedName, upiId: trimmedUpi, otp });
      setOtp('');
      onSaved?.();
      onClose();
    } catch (err) {
      setError(getErrorMessage(err, 'Could not update profile'));
    } finally {
      setSaving(false);
    }
  };

  const handleLogout = () => {
    logout();
    onClose();
    onLogout?.();
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Your Profile"
      subtitle="Add your UPI ID so group members can pay you in one tap."
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {error && (
          <div className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-sm text-rose-700">
            {error}
          </div>
        )}

        <div>
          <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-500">
            Email
          </label>
          <div className="rounded-xl border border-slate-100 bg-slate-100/80 px-3.5 py-2.5 text-sm text-slate-600">
            {user?.email}
          </div>
        </div>

        <div>
          <label htmlFor="profile-name" className="mb-1.5 block text-sm font-semibold text-slate-700">
            Display Name
          </label>
          <div className="relative">
            <UserIcon className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              id="profile-name"
              type="text"
              maxLength={80}
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 py-3 pl-10 pr-4 text-sm text-slate-900 outline-none transition focus:border-emerald-500 focus:bg-white focus:ring-4 focus:ring-emerald-500/10"
            />
          </div>
        </div>

        <div>
          <label htmlFor="profile-upi" className="mb-1.5 block text-sm font-semibold text-slate-700">
            UPI ID
          </label>
          <div className="relative">
            <Smartphone className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              id="profile-upi"
              type="text"
              maxLength={100}
              value={upiId}
              onChange={(e) => setUpiId(e.target.value)}
              placeholder="yourname@okicici"
              className="w-full rounded-xl border border-slate-200 bg-slate-50 py-3 pl-10 pr-4 text-sm text-slate-900 outline-none transition focus:border-emerald-500 focus:bg-white focus:ring-4 focus:ring-emerald-500/10"
            />
          </div>
          <p className="mt-1.5 text-xs text-slate-500">
            Used for instant GPay, PhonePe, and Paytm deep links on Settle Up cards.
          </p>
        </div>

        <OtpInput
          email={user?.email || ''}
          purpose="PROFILE_UPDATE"
          label="Verify Email OTP to Save"
          value={otp}
          onChange={setOtp}
          onError={setError}
          onSent={(msg) => showToast(msg)}
          disabled={saving}
        />

        <button
          type="submit"
          disabled={saving}
          className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 py-3 text-sm font-semibold text-white shadow-sm shadow-emerald-600/20 transition hover:from-emerald-700 hover:to-teal-700 disabled:opacity-60"
        >
          {saving && <Loader2 className="h-4 w-4 animate-spin" />}
          {saving ? 'Saving...' : 'Verify OTP & Save Changes'}
        </button>

        {onLogout && (
          <div className="border-t border-slate-100 pt-3">
            <button
              type="button"
              onClick={handleLogout}
              className="flex w-full items-center justify-center gap-2 rounded-xl border border-rose-200 bg-rose-50/70 py-2.5 text-sm font-semibold text-rose-700 transition hover:bg-rose-100"
            >
              <LogOut className="h-4 w-4" />
              Sign Out
            </button>
          </div>
        )}
      </form>
    </Modal>
  );
}
