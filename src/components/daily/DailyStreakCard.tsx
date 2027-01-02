'use client';

import React, { useState } from 'react';
import {
  CheckCircle2,
  Flame,
  Loader2,
  ShieldCheck,
  Snowflake,
  Trophy,
} from 'lucide-react';
import { api, getErrorMessage } from '@/lib/api';
import { useToast } from '@/components/Toast';
import { Avatar } from '@/components/Avatar';
import type { SquadStreakMember, StreakState } from '@/types';

interface Props {
  streak: StreakState;
  leaderboard: SquadStreakMember[];
  onUpdated: (streak: StreakState, leaderboard: SquadStreakMember[]) => void;
}

function shortDayLabel(dateKey: string): string {
  const parts = dateKey.split('-').map(Number);
  if (parts.length !== 3) return '';
  const d = new Date(Date.UTC(parts[0], parts[1] - 1, parts[2]));
  return d.toLocaleDateString('en-US', { weekday: 'short', timeZone: 'UTC' }).slice(0, 1);
}

export function DailyStreakCard({ streak, leaderboard, onUpdated }: Props) {
  const { showToast } = useToast();
  const [busyMode, setBusyMode] = useState<string | null>(null);

  const handleCheckIn = async (mode: 'logged_all' | 'no_spend' | 'freeze') => {
    setBusyMode(mode);
    try {
      const { data } = await api.post<{
        alreadyCheckedIn: boolean;
        streak: StreakState;
        squadLeaderboard: SquadStreakMember[];
      }>('/daily/checkin', { mode });

      onUpdated(data.streak, data.squadLeaderboard);
      if (data.alreadyCheckedIn) {
        showToast('Already checked in for today!', 'info');
      } else if (mode === 'freeze') {
        showToast(`Streak rescued! ${data.streak.currentStreak}d streak active`);
      } else if (mode === 'no_spend') {
        showToast(`No-Spend Day locked! ${data.streak.currentStreak}d streak`);
      } else {
        showToast(`Daily check-in complete! ${data.streak.currentStreak}d streak`);
      }
    } catch (err) {
      showToast(getErrorMessage(err, 'Could not complete check-in'), 'error');
    } finally {
      setBusyMode(null);
    }
  };

  return (
    <section className="space-y-4 rounded-3xl border border-amber-200/80 bg-white p-4 shadow-sm">
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-amber-500 to-orange-600 text-white shadow-sm">
            <Flame className="h-6 w-6" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-base font-extrabold text-slate-900">
                {streak.currentStreak}-Day Money Streak
              </h2>
              {streak.checkedInToday && (
                <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-bold text-emerald-800">
                  <CheckCircle2 className="h-3 w-3" />
                  Today done
                </span>
              )}
            </div>
            <p className="text-xs text-slate-500">
              Best: <span className="font-bold text-slate-700">{streak.longestStreak}d</span> ·{' '}
              <span className="inline-flex items-center gap-0.5 text-sky-700 font-semibold">
                <Snowflake className="h-3 w-3" />
                {streak.freezesRemaining} freeze{streak.freezesRemaining === 1 ? '' : 's'} left
              </span>
            </p>
          </div>
        </div>
      </div>

      {/* 7-Day Streak Dot Strip */}
      <div className="grid grid-cols-7 gap-1.5 rounded-2xl bg-slate-50 p-2.5">
        {streak.last7Days.map((day) => {
          const active = Boolean(day.mode);
          const isFreeze = day.mode === 'freeze';
          return (
            <div key={day.dateKey} className="flex flex-col items-center gap-1">
              <span className="text-[10px] font-bold text-slate-400">
                {shortDayLabel(day.dateKey)}
              </span>
              <div
                className={`flex h-8 w-8 items-center justify-center rounded-xl text-xs font-extrabold transition ${
                  isFreeze
                    ? 'bg-sky-100 text-sky-700 ring-1 ring-sky-300'
                    : active
                      ? 'bg-gradient-to-br from-amber-500 to-orange-500 text-white shadow-sm'
                      : day.isToday
                        ? 'border-2 border-dashed border-amber-400 bg-amber-50/70 text-amber-700'
                        : 'bg-slate-200/70 text-slate-400'
                }`}
                title={`${day.dateKey}${day.mode ? ` (${day.mode})` : ''}`}
              >
                {isFreeze ? (
                  <Snowflake className="h-3.5 w-3.5" />
                ) : active ? (
                  <Flame className="h-3.5 w-3.5" />
                ) : (
                  day.dateKey.slice(-2)
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Action Buttons */}
      {!streak.checkedInToday && (
        <div className="space-y-2">
          {streak.canUseFreeze && (
            <button
              type="button"
              disabled={Boolean(busyMode)}
              onClick={() => handleCheckIn('freeze')}
              className="flex w-full items-center justify-center gap-1.5 rounded-xl border border-sky-200 bg-sky-50 py-2.5 text-xs font-bold text-sky-800 transition hover:bg-sky-100 disabled:opacity-60"
            >
              {busyMode === 'freeze' ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Snowflake className="h-4 w-4" />
              )}
              Missed yesterday — Use 1 Streak Freeze & Continue ({streak.storedStreak + 1}d)
            </button>
          )}

          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              disabled={Boolean(busyMode)}
              onClick={() => handleCheckIn('logged_all')}
              className="flex items-center justify-center gap-1.5 rounded-xl bg-amber-500 px-3 py-2.5 text-xs font-bold text-white shadow-sm transition hover:bg-amber-600 disabled:opacity-60"
            >
              {busyMode === 'logged_all' ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <CheckCircle2 className="h-3.5 w-3.5" />
              )}
              Logged Today
            </button>
            <button
              type="button"
              disabled={Boolean(busyMode)}
              onClick={() => handleCheckIn('no_spend')}
              className="flex items-center justify-center gap-1.5 rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-2.5 text-xs font-bold text-emerald-800 transition hover:bg-emerald-100 disabled:opacity-60"
            >
              {busyMode === 'no_spend' ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <ShieldCheck className="h-3.5 w-3.5" />
              )}
              No-Spend Day
            </button>
          </div>
        </div>
      )}

      {/* Squad Streak Leaderboard */}
      {leaderboard.length > 0 && (
        <div className="space-y-2 pt-1">
          <div className="flex items-center justify-between">
            <p className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-slate-500">
              <Trophy className="h-3.5 w-3.5 text-amber-500" />
              Squad Streak Leaderboard
            </p>
            <span className="text-[11px] text-slate-400">Across your groups</span>
          </div>

          <div className="divide-y divide-slate-100 overflow-hidden rounded-2xl border border-slate-100 bg-slate-50/70">
            {leaderboard.slice(0, 6).map((member, index) => (
              <div
                key={member.userId}
                className={`flex items-center justify-between gap-2 px-3 py-2 ${
                  member.isMe ? 'bg-amber-50/70' : ''
                }`}
              >
                <div className="flex min-w-0 items-center gap-2.5">
                  <span className="w-4 text-center text-xs font-extrabold text-slate-400">
                    {index + 1}
                  </span>
                  <Avatar name={member.name} seed={member.userId} size="xs" />
                  <div className="min-w-0">
                    <p className="truncate text-xs font-bold text-slate-800">
                      {member.isMe ? `${member.name.split(' ')[0]} (You)` : member.name}
                    </p>
                    <p className="text-[10px] text-slate-400">
                      {member.checkedInToday ? 'Checked in today' : 'Not checked in yet'}
                    </p>
                  </div>
                </div>
                <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-white px-2.5 py-1 text-xs font-extrabold text-amber-700 shadow-sm">
                  <Flame className="h-3 w-3 text-amber-500" />
                  {member.currentStreak}d
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}
