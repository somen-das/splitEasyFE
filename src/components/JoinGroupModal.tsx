'use client';

import React, { useState } from 'react';
import { Loader2, KeyRound } from 'lucide-react';
import { Modal } from '@/components/Modal';
import { api, getErrorMessage } from '@/lib/api';
import { extractInviteCode } from '@/lib/format';
import type { Group } from '@/types';

interface JoinGroupModalProps {
  open: boolean;
  onClose: () => void;
  onJoined: (group: Group, alreadyMember: boolean) => void;
}

export function JoinGroupModal({ open, onClose, onJoined }: JoinGroupModalProps) {
  const [input, setInput] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const handleClose = () => {
    if (submitting) return;
    setError('');
    setInput('');
    onClose();
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const code = extractInviteCode(input);
    if (!code) {
      setError('Enter a valid invite code or paste an invite link.');
      return;
    }

    setSubmitting(true);
    setError('');
    try {
      const { data } = await api.post<{ group: Group; alreadyMember: boolean }>(
        `/groups/join/${encodeURIComponent(code)}`
      );
      setInput('');
      onJoined(data.group, Boolean(data.alreadyMember));
    } catch (err) {
      setError(getErrorMessage(err, 'Could not join group'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal
      open={open}
      onClose={handleClose}
      title="Join a group"
      subtitle="Enter the 7-character invite code or paste a full invite link."
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {error && (
          <div className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-sm text-rose-700">
            {error}
          </div>
        )}

        <div>
          <label htmlFor="invite-code" className="mb-1.5 block text-sm font-semibold text-slate-700">
            Invite Code or Link
          </label>
          <div className="relative">
            <KeyRound className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              id="invite-code"
              type="text"
              autoFocus
              value={input}
              onChange={(e) => {
                setInput(e.target.value);
                if (error) setError('');
              }}
              placeholder="e.g., AB7K9MP or /join/AB7K9MP"
              className="w-full rounded-xl border border-slate-200 bg-slate-50 py-3 pl-10 pr-4 text-sm font-medium uppercase tracking-wider text-slate-900 outline-none transition placeholder:normal-case placeholder:tracking-normal focus:border-emerald-500 focus:bg-white focus:ring-4 focus:ring-emerald-500/10"
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={submitting}
          className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 py-3 text-sm font-semibold text-white shadow-sm shadow-emerald-600/20 transition hover:from-emerald-700 hover:to-teal-700 disabled:opacity-60"
        >
          {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
          {submitting ? 'Joining...' : 'Join Group'}
        </button>
      </form>
    </Modal>
  );
}
