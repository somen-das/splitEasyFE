'use client';

import React, { useState } from 'react';
import { ArrowRight, CheckCircle2, Loader2, Lock } from 'lucide-react';
import { Modal } from '@/components/Modal';
import { Avatar } from '@/components/Avatar';
import { api, getErrorMessage } from '@/lib/api';
import { formatINR } from '@/lib/format';
import type { SettlementTransaction, SettlementsResponse } from '@/types';

interface ConfirmPaymentModalProps {
  open: boolean;
  onClose: () => void;
  groupId: string;
  transaction: SettlementTransaction | null;
  isFinalPayment: boolean;
  canCloseTrip: boolean;
  onConfirmed: (payload: { groupClosed: boolean; settlements: SettlementsResponse }) => void;
}

export function ConfirmPaymentModal({
  open,
  onClose,
  groupId,
  transaction,
  isFinalPayment,
  canCloseTrip,
  onConfirmed,
}: ConfirmPaymentModalProps) {
  const [submittingMode, setSubmittingMode] = useState<'none' | 'pay' | 'payAndClose'>('none');
  const [error, setError] = useState('');

  const busy = submittingMode !== 'none';

  const handleClose = () => {
    if (busy) return;
    setError('');
    onClose();
  };

  const handleConfirm = async (autoClose: boolean) => {
    if (!transaction) return;
    setSubmittingMode(autoClose ? 'payAndClose' : 'pay');
    setError('');
    try {
      const { data } = await api.post<{
        groupClosed: boolean;
        settlements: SettlementsResponse;
      }>(`/groups/${groupId}/settlements/pay`, {
        fromId: transaction.fromId,
        toId: transaction.toId,
        amount: transaction.amount,
        autoClose,
      });
      onConfirmed({ groupClosed: Boolean(data.groupClosed), settlements: data.settlements });
      onClose();
    } catch (err) {
      setError(getErrorMessage(err, 'Could not record payment'));
    } finally {
      setSubmittingMode('none');
    }
  };

  return (
    <Modal
      open={open && Boolean(transaction)}
      onClose={handleClose}
      title={isFinalPayment ? 'Confirm final payment received' : 'Confirm payment received'}
      subtitle={
        isFinalPayment
          ? 'Verify the money is in your account — this clears the final balance.'
          : 'Only confirm once you have actually received this money.'
      }
    >
      {transaction && (
        <div className="space-y-4">
          {error && (
            <div className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-sm text-rose-700">
              {error}
            </div>
          )}

          <div className="flex flex-col items-center rounded-2xl border border-emerald-200 bg-emerald-50/70 px-4 py-5 text-center">
            <div className="flex items-center gap-3">
              <div className="flex flex-col items-center gap-1">
                <Avatar name={transaction.fromName} seed={transaction.fromId} size="md" />
                <span className="max-w-[96px] truncate text-xs font-bold text-slate-800">
                  {transaction.fromName}
                </span>
              </div>
              <ArrowRight className="h-5 w-5 text-emerald-600" />
              <div className="flex flex-col items-center gap-1">
                <Avatar name={transaction.toName} seed={transaction.toId} size="md" />
                <span className="max-w-[96px] truncate text-xs font-bold text-slate-800">
                  {transaction.toName}
                </span>
              </div>
            </div>

            <p className="mt-3 text-3xl font-extrabold tracking-tight text-slate-900">
              {formatINR(transaction.amount)}
            </p>
            {transaction.toUpi && (
              <p className="mt-1 font-mono text-xs text-emerald-800">{transaction.toUpi}</p>
            )}
          </div>

          {isFinalPayment && canCloseTrip && (
            <div className="flex items-start gap-2.5 rounded-xl border border-amber-200 bg-amber-50 px-3.5 py-3 text-xs leading-relaxed text-amber-900">
              <Lock className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" />
              <p>
                Closing the trip moves it to <span className="font-bold">History (read-only)</span>.
                Nobody will be able to add, edit, or delete expenses, members, or payments.
              </p>
            </div>
          )}

          {isFinalPayment && !canCloseTrip && (
            <div className="flex items-start gap-2.5 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-3 text-xs leading-relaxed text-slate-700">
              <Lock className="mt-0.5 h-4 w-4 shrink-0 text-slate-500" />
              <p>
                This clears the final pending payment. Once confirmed, only the trip creator can
                close the trip.
              </p>
            </div>
          )}

          {isFinalPayment && canCloseTrip ? (
            <div className="space-y-2.5">
              <button
                type="button"
                disabled={busy}
                onClick={() => handleConfirm(true)}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 py-3.5 text-sm font-bold text-white shadow-sm shadow-emerald-600/20 transition hover:from-emerald-700 hover:to-teal-700 disabled:opacity-60"
              >
                {submittingMode === 'payAndClose' ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Lock className="h-4 w-4" />
                )}
                {submittingMode === 'payAndClose'
                  ? 'Closing trip...'
                  : 'Confirm Received & Close Trip'}
              </button>
              <button
                type="button"
                disabled={busy}
                onClick={() => handleConfirm(false)}
                className="flex w-full items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 disabled:opacity-60"
              >
                {submittingMode === 'pay' ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                )}
                {submittingMode === 'pay' ? 'Saving...' : 'Confirm Received Only (Keep Open)'}
              </button>
            </div>
          ) : (
            <div className="flex gap-2.5">
              <button
                type="button"
                disabled={busy}
                onClick={handleClose}
                className="flex-1 rounded-xl border border-slate-200 bg-white py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 disabled:opacity-60"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={busy}
                onClick={() => handleConfirm(false)}
                className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-emerald-600 py-3 text-sm font-bold text-white transition hover:bg-emerald-700 disabled:opacity-60"
              >
                {submittingMode === 'pay' ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <CheckCircle2 className="h-4 w-4" />
                )}
                {submittingMode === 'pay' ? 'Saving...' : 'Confirm Received'}
              </button>
            </div>
          )}
        </div>
      )}
    </Modal>
  );
}
