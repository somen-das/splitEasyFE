'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { Award, BellRing, ChevronRight, Loader2, ShieldCheck } from 'lucide-react';
import { api, getErrorMessage } from '@/lib/api';
import { formatINR } from '@/lib/format';
import { useToast } from '@/components/Toast';
import type { KarmaState } from '@/types';

interface Props {
  karma: KarmaState;
}

export function KarmaScoreCard({ karma }: Props) {
  const { showToast } = useToast();
  const [nudgingKey, setNudgingKey] = useState<string | null>(null);

  const handleNudge = async (groupId: string, toUserId: string, name: string) => {
    const key = `${groupId}-${toUserId}`;
    setNudgingKey(key);
    try {
      const { data } = await api.post<{ message: string }>(
        `/groups/${groupId}/settlements/nudge`,
        { toUserId }
      );
      showToast(data.message || `Reminded ${name.split(' ')[0]}!`);
    } catch (err) {
      showToast(getErrorMessage(err, 'Could not send nudge'), 'error');
    } finally {
      setNudgingKey(null);
    }
  };

  const scoreTone =
    karma.score >= 90
      ? 'from-emerald-600 to-teal-600 text-white'
      : karma.score >= 75
        ? 'from-sky-600 to-indigo-600 text-white'
        : 'from-amber-500 to-orange-600 text-white';

  return (
    <section className="space-y-4 rounded-3xl border border-slate-200/80 bg-white p-4 shadow-sm">
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div
            className={`flex h-12 w-12 shrink-0 flex-col items-center justify-center rounded-2xl bg-gradient-to-br shadow-sm ${scoreTone}`}
          >
            <span className="text-base font-extrabold leading-none">{karma.score}</span>
            <span className="text-[9px] font-bold opacity-85">/100</span>
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <h2 className="text-sm font-extrabold text-slate-900">Settler Karma Score</h2>
              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-bold text-emerald-700">
                <Award className="h-3 w-3" />
                {karma.tier}
              </span>
            </div>
            <p className="text-xs text-slate-500">
              {karma.badge} · {karma.settledPaymentsCount} settled · {karma.closedTripsCount} closed
            </p>
          </div>
        </div>
      </div>

      {/* Summary Tiles */}
      <div className="grid grid-cols-2 gap-2.5">
        <div className="rounded-2xl border border-rose-100 bg-rose-50/70 p-3">
          <p className="text-[10px] font-bold uppercase tracking-wider text-rose-700">
            Pending You Owe
          </p>
          <p className="mt-0.5 text-lg font-extrabold text-rose-900">
            {formatINR(karma.youOweTotal)}
          </p>
          <p className="text-[10px] text-rose-700/80">
            {karma.pendingOweTransactions.length} active due
            {karma.pendingOweTransactions.length === 1 ? '' : 's'}
          </p>
        </div>

        <div className="rounded-2xl border border-emerald-100 bg-emerald-50/70 p-3">
          <p className="text-[10px] font-bold uppercase tracking-wider text-emerald-700">
            Pending To Receive
          </p>
          <p className="mt-0.5 text-lg font-extrabold text-emerald-900">
            {formatINR(karma.youGetBackTotal)}
          </p>
          <p className="text-[10px] text-emerald-700/80">
            {karma.pendingReceiveTransactions.length} friend
            {karma.pendingReceiveTransactions.length === 1 ? '' : 's'} owe you
          </p>
        </div>
      </div>

      {/* Pending You Owe Links */}
      {karma.pendingOweTransactions.length > 0 ? (
        <div className="space-y-1.5">
          <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
            Settle Fast to Boost Score
          </p>
          <div className="space-y-1.5">
            {karma.pendingOweTransactions.map((tx, idx) => (
              <Link
                key={`${tx.groupId}-${tx.toId}-${idx}`}
                href={`/group/${tx.groupId}`}
                className="flex items-center justify-between gap-2 rounded-xl border border-rose-200/80 bg-white px-3 py-2 text-xs transition hover:border-emerald-300 hover:bg-emerald-50/40"
              >
                <div className="min-w-0">
                  <p className="truncate font-bold text-slate-900">
                    Pay {tx.toName} · {formatINR(tx.amount)}
                  </p>
                  <p className="truncate text-[11px] text-slate-500">{tx.groupTitle}</p>
                </div>
                <ChevronRight className="h-4 w-4 shrink-0 text-slate-400" />
              </Link>
            ))}
          </div>
        </div>
      ) : (
        <div className="flex items-center gap-2 rounded-xl bg-emerald-50/70 px-3 py-2 text-xs font-semibold text-emerald-800">
          <ShieldCheck className="h-4 w-4 shrink-0 text-emerald-600" />
          Zero pending dues across your groups!
        </div>
      )}

      {/* Pending Receive + 1-Tap Nudge */}
      {karma.pendingReceiveTransactions.length > 0 && (
        <div className="space-y-1.5">
          <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
            Smart Nudge Friends
          </p>
          <div className="space-y-1.5">
            {karma.pendingReceiveTransactions.map((tx, idx) => {
              const key = `${tx.groupId}-${tx.fromId}`;
              const isBusy = nudgingKey === key;
              return (
                <div
                  key={`${key}-${idx}`}
                  className="flex items-center justify-between gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs"
                >
                  <Link href={`/group/${tx.groupId}`} className="min-w-0 flex-1">
                    <p className="truncate font-bold text-slate-800">
                      {tx.fromName} owes {formatINR(tx.amount)}
                    </p>
                    <p className="truncate text-[10px] text-slate-500">{tx.groupTitle}</p>
                  </Link>
                  <button
                    type="button"
                    disabled={isBusy}
                    onClick={() => handleNudge(tx.groupId, tx.fromId, tx.fromName)}
                    className="inline-flex shrink-0 items-center gap-1 rounded-lg bg-emerald-600 px-2.5 py-1.5 text-[11px] font-bold text-white transition hover:bg-emerald-700 disabled:opacity-60"
                  >
                    {isBusy ? (
                      <Loader2 className="h-3 w-3 animate-spin" />
                    ) : (
                      <BellRing className="h-3 w-3" />
                    )}
                    Nudge
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </section>
  );
}
