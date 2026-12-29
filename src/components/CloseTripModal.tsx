'use client';

import React, { useState } from 'react';
import { Loader2, Lock, ShieldAlert } from 'lucide-react';
import { Modal } from '@/components/Modal';
import { api, getErrorMessage } from '@/lib/api';
import type { Group } from '@/types';

interface CloseTripModalProps {
  open: boolean;
  onClose: () => void;
  groupId: string;
  groupTitle: string;
  expenseCount: number;
  onClosed: (group: Group) => void;
}

export function CloseTripModal({
  open,
  onClose,
  groupId,
  groupTitle,
  expenseCount,
  onClosed,
}: CloseTripModalProps) {
  const [closing, setClosing] = useState(false);
  const [error, setError] = useState('');

  const handleClose = () => {
    if (closing) return;
    setError('');
    onClose();
  };

  const handleConfirmClose = async () => {
    setClosing(true);
    setError('');
    try {
      const { data } = await api.post<{ group: Group }>(`/groups/${groupId}/close`);
      onClosed(data.group);
      onClose();
    } catch (err) {
      setError(getErrorMessage(err, 'Could not close trip'));
    } finally {
      setClosing(false);
    }
  };

  return (
    <Modal
      open={open}
      onClose={handleClose}
      title="Close Trip?"
      subtitle={`Archive "${groupTitle}" into read-only history.`}
    >
      <div className="space-y-4">
        {error && (
          <div className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-sm text-rose-700">
            {error}
          </div>
        )}

        <div className="flex items-start gap-3 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-950">
          <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0 text-amber-700" />
          <div className="space-y-1">
            <p className="font-bold">This action is permanent</p>
            <ul className="list-disc space-y-1 pl-4 text-xs leading-relaxed text-amber-900">
              <li>All expenses ({expenseCount}) and payments stay visible in History.</li>
              <li>Nobody can add, edit, or delete expenses or payment records.</li>
              <li>New members can no longer join with the invite link.</li>
            </ul>
          </div>
        </div>

        <div className="flex gap-2.5">
          <button
            type="button"
            disabled={closing}
            onClick={handleClose}
            className="flex-1 rounded-xl border border-slate-200 bg-white py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 disabled:opacity-60"
          >
            Keep Open
          </button>
          <button
            type="button"
            disabled={closing}
            onClick={handleConfirmClose}
            className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-slate-900 py-3 text-sm font-bold text-white transition hover:bg-slate-800 disabled:opacity-60"
          >
            {closing ? <Loader2 className="h-4 w-4 animate-spin" /> : <Lock className="h-4 w-4" />}
            {closing ? 'Closing...' : 'Close Trip'}
          </button>
        </div>
      </div>
    </Modal>
  );
}
