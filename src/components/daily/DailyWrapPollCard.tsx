'use client';

import React, { useState } from 'react';
import { BarChart3, Check, Lightbulb, Loader2, Vote } from 'lucide-react';
import { api, getErrorMessage } from '@/lib/api';
import { formatINR } from '@/lib/format';
import { useToast } from '@/components/Toast';
import type { DailyPoll, PocketMetrics } from '@/types';

interface Props {
  pocket: PocketMetrics;
  poll: DailyPoll;
  onPollUpdated: (poll: DailyPoll) => void;
}

export function DailyWrapPollCard({ pocket, poll, onPollUpdated }: Props) {
  const { showToast } = useToast();
  const [votingId, setVotingId] = useState<string | null>(null);

  const handleVote = async (optionId: string) => {
    setVotingId(optionId);
    try {
      const { data } = await api.post<{ poll: DailyPoll }>('/daily/poll/vote', { optionId });
      onPollUpdated(data.poll);
      showToast('Vote recorded!');
    } catch (err) {
      showToast(getErrorMessage(err, 'Could not submit vote'), 'error');
    } finally {
      setVotingId(null);
    }
  };

  const hasVoted = Boolean(poll.userSelectedOptionId);

  return (
    <section className="space-y-4 rounded-3xl border border-slate-200/80 bg-white p-4 shadow-sm">
      {/* Today's Expense Pulse Wrap */}
      <div>
        <div className="mb-2.5 flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-slate-100 text-slate-700">
            <BarChart3 className="h-4 w-4" />
          </div>
          <div>
            <h2 className="text-sm font-extrabold text-slate-900">Today&apos;s Spend Pulse</h2>
            <p className="text-[11px] text-slate-500">Compare your pace at a glance</p>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2.5">
          <div className="rounded-2xl border border-slate-100 bg-slate-50 p-3">
            <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
              Today vs Yesterday
            </p>
            <p className="mt-1 text-base font-extrabold text-slate-900">
              {formatINR(pocket.todaySpent)}
            </p>
            <p className="text-[11px] text-slate-500">
              Yesterday: {formatINR(pocket.yesterdaySpent)}
            </p>
          </div>

          <div className="rounded-2xl border border-slate-100 bg-slate-50 p-3">
            <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
              Last 7d vs Prev 7d
            </p>
            <p className="mt-1 text-base font-extrabold text-slate-900">
              {formatINR(pocket.thisWeekSpent)}
            </p>
            <p className="text-[11px] text-slate-500">
              Previous 7d: {formatINR(pocket.lastWeekSpent)}
            </p>
          </div>
        </div>
      </div>

      {/* 1-Minute Daily Finance Tip */}
      <div className="rounded-2xl border border-amber-200/80 bg-amber-50/70 p-3.5">
        <p className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-amber-800">
          <Lightbulb className="h-3.5 w-3.5" />
          1-Minute Tip · {poll.tipTitle}
        </p>
        <p className="mt-1 text-xs leading-relaxed text-amber-950/90">{poll.tipBody}</p>
      </div>

      {/* Daily Money Poll */}
      <div className="space-y-2.5">
        <div className="flex items-center justify-between gap-2">
          <p className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-emerald-800">
            <Vote className="h-3.5 w-3.5" />
            Today&apos;s Money Poll
          </p>
          <span className="text-[11px] font-medium text-slate-400">
            {poll.totalVotes} {poll.totalVotes === 1 ? 'vote' : 'votes'}
          </span>
        </div>

        <p className="text-sm font-bold text-slate-900">{poll.question}</p>

        <div className="space-y-2">
          {poll.options.map((opt) => {
            const isSelected = poll.userSelectedOptionId === opt.id;
            const isBusy = votingId === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                disabled={Boolean(votingId)}
                onClick={() => handleVote(opt.id)}
                className={`relative w-full overflow-hidden rounded-xl border px-3.5 py-2.5 text-left transition ${
                  isSelected
                    ? 'border-emerald-500 bg-emerald-50/60'
                    : 'border-slate-200 bg-white hover:border-emerald-300'
                }`}
              >
                {hasVoted && (
                  <div
                    className={`pointer-events-none absolute inset-y-0 left-0 transition-all duration-500 ${
                      isSelected ? 'bg-emerald-200/50' : 'bg-slate-100'
                    }`}
                    style={{ width: `${opt.percent}%` }}
                  />
                )}
                <div className="relative flex items-center justify-between gap-2 text-xs">
                  <span className="inline-flex items-center gap-1.5 font-bold text-slate-800">
                    {isBusy ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin text-emerald-600" />
                    ) : isSelected ? (
                      <Check className="h-3.5 w-3.5 text-emerald-600 stroke-[2.5]" />
                    ) : null}
                    {opt.label}
                  </span>
                  {hasVoted && (
                    <span className="shrink-0 font-extrabold text-slate-700">{opt.percent}%</span>
                  )}
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
