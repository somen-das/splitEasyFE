'use client';

import React, { useCallback, useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import {
  Calendar,
  Check,
  Cloud,
  Flame,
  Loader2,
  Lock,
  RotateCcw,
  Save,
  Sparkles,
  Target,
  Upload,
} from 'lucide-react';
import { useAuth } from '@/components/AuthContext';
import { useToast } from '@/components/Toast';
import { api, getErrorMessage } from '@/lib/api';
import { formatINR } from '@/lib/format';
import type { SavingsChallenge, SavingsCompletedDay } from '@/types';

const LOCAL_STORAGE_KEY = 'spliteasy_365_checked_days';
const IST_OFFSET_MS = (5 * 60 + 30) * 60 * 1000;

function getIstDateKey(value: Date | string = new Date()): string {
  const d = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(d.getTime())) return '';
  return new Date(d.getTime() + IST_OFFSET_MS).toISOString().slice(0, 10);
}

function isSavedTodayIst(savedAt?: string | null): boolean {
  if (!savedAt) return false;
  const savedKey = getIstDateKey(savedAt);
  return Boolean(savedKey) && savedKey === getIstDateKey();
}

function getTodayIso(): string {
  return getIstDateKey();
}

function getDateForDay(startDate: string, day: number): string {
  const base = new Date(`${startDate}T00:00:00`);
  if (Number.isNaN(base.getTime())) return '';
  base.setDate(base.getDate() + (day - 1));
  return base.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });
}

function getDayIndexForToday(startDate: string): number {
  const start = new Date(`${startDate}T00:00:00`);
  if (Number.isNaN(start.getTime())) return 1;
  const now = new Date();
  now.setHours(0, 0, 0, 0);
  const diffDays = Math.floor((now.getTime() - start.getTime()) / 86400000) + 1;
  return diffDays;
}

function computeLocalStreaks(daysSet: Set<number>): { current: number; longest: number } {
  let longest = 0;
  let running = 0;
  let highest = 0;
  for (let d = 1; d <= 365; d += 1) {
    if (daysSet.has(d)) {
      running += 1;
      highest = d;
      if (running > longest) longest = running;
    } else {
      running = 0;
    }
  }
  let current = 0;
  for (let d = highest; d >= 1; d -= 1) {
    if (daysSet.has(d)) current += 1;
    else break;
  }
  return { current, longest };
}

export function SavingsChallengeCalculator() {
  const { user, loading: authLoading } = useAuth();
  const { showToast } = useToast();

  const [goalName, setGoalName] = useState('My 365-Day Savings Goal');
  const [startDate, setStartDate] = useState(getTodayIso());
  const [startAmount, setStartAmount] = useState('1');
  const [dailyStep, setDailyStep] = useState('1');
  const [reverseOrder, setReverseOrder] = useState(false);
  const [targetGoalInput, setTargetGoalInput] = useState('');

  const [completedEntries, setCompletedEntries] = useState<SavingsCompletedDay[]>([]);
  const [serverStats, setServerStats] = useState<{
    currentStreak: number;
    longestStreak: number;
    savedSoFar: number;
  } | null>(null);

  const [loadingCloud, setLoadingCloud] = useState(false);
  const [savingSettings, setSavingSettings] = useState(false);
  const [togglingDay, setTogglingDay] = useState<number | null>(null);
  const [importing, setImporting] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);
  const [resetting, setResetting] = useState(false);

  const [localDraftDays, setLocalDraftDays] = useState<number[]>([]);
  const [visibleRange, setVisibleRange] = useState<'1-90' | '91-180' | '181-270' | '271-365'>('1-90');
  const [statusFilter, setStatusFilter] = useState<'all' | 'pending' | 'saved'>('all');

  const applyServerChallenge = useCallback((challenge: SavingsChallenge) => {
    setGoalName(challenge.goalName);
    setStartDate(challenge.startDate);
    setStartAmount(String(challenge.startAmount));
    setDailyStep(String(challenge.dailyStep));
    setReverseOrder(Boolean(challenge.reverseOrder));
    setCompletedEntries(challenge.completedDays || []);
    setServerStats({
      currentStreak: challenge.currentStreak,
      longestStreak: challenge.longestStreak,
      savedSoFar: challenge.savedSoFar,
    });
  }, []);

  // Load localStorage guest days once
  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(LOCAL_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) {
          const valid = parsed.filter((n) => Number.isInteger(n) && n >= 1 && n <= 365);
          setLocalDraftDays(valid);
          if (!user) {
            setCompletedEntries(
              valid.map((d) => ({ day: d, amount: 0, savedAt: new Date().toISOString() }))
            );
          }
        }
      }
    } catch {
      // Ignore storage access issues
    }
  }, [user]);

  // Load authenticated user's personal cloud tracker
  useEffect(() => {
    if (authLoading) return;
    if (!user) {
      setServerStats(null);
      return;
    }

    let active = true;
    setLoadingCloud(true);
    api
      .get<{ challenge: SavingsChallenge }>('/savings')
      .then(({ data }) => {
        if (active) applyServerChallenge(data.challenge);
      })
      .catch((err) => {
        if (active) showToast(getErrorMessage(err, 'Could not load your savings tracker'), 'error');
      })
      .finally(() => {
        if (active) setLoadingCloud(false);
      });

    return () => {
      active = false;
    };
  }, [authLoading, user, applyServerChallenge, showToast]);

  const completedMap = useMemo(() => {
    const map = new Map<number, SavingsCompletedDay>();
    completedEntries.forEach((entry) => map.set(entry.day, entry));
    return map;
  }, [completedEntries]);

  const schedule = useMemo(() => {
    const start = Math.max(0, Number(startAmount) || 0);
    const step = Math.max(0, Number(dailyStep) || 0);

    const days = Array.from({ length: 365 }, (_, i) => {
      const dayNumber = i + 1;
      const idx = reverseOrder ? 364 - i : i;
      return {
        day: dayNumber,
        amount: Math.round((start + idx * step) * 100) / 100,
        dateLabel: getDateForDay(startDate, dayNumber),
      };
    });

    const totalGoal = days.reduce((s, d) => s + d.amount, 0);
    const savedLocal = days.reduce((s, d) => {
      const entry = completedMap.get(d.day);
      if (!entry) return s;
      return s + (user && entry.amount >= 0 ? entry.amount : d.amount);
    }, 0);

    const completedSet = new Set(completedEntries.map((e) => e.day));
    const localStreaks = computeLocalStreaks(completedSet);
    const highestDay = Math.max(...days.map((d) => d.amount), 0);
    const nextUnsaved = days.find((d) => !completedSet.has(d.day)) || null;

    // 12 roughly equal monthly buckets for visual progress chart
    const monthly = Array.from({ length: 12 }, (_, mIdx) => {
      const sliceStart = Math.floor((mIdx * 365) / 12);
      const sliceEnd = Math.floor(((mIdx + 1) * 365) / 12);
      const bucket = days.slice(sliceStart, sliceEnd);
      const target = bucket.reduce((s, d) => s + d.amount, 0);
      const saved = bucket.reduce((s, d) => {
        const entry = completedMap.get(d.day);
        if (!entry) return s;
        return s + (user && entry.amount >= 0 ? entry.amount : d.amount);
      }, 0);
      return { label: `M${mIdx + 1}`, target, saved, pct: target > 0 ? Math.min(100, (saved / target) * 100) : 0 };
    });

    return {
      days,
      totalGoal,
      savedSoFar: user && serverStats ? serverStats.savedSoFar : savedLocal,
      currentStreak: user && serverStats ? serverStats.currentStreak : localStreaks.current,
      longestStreak: user && serverStats ? serverStats.longestStreak : localStreaks.longest,
      highestDay,
      nextUnsaved,
      monthly,
    };
  }, [startAmount, dailyStep, reverseOrder, startDate, completedMap, completedEntries, user, serverStats]);

  const progressPct =
    schedule.totalGoal > 0 ? Math.min(100, (schedule.savedSoFar / schedule.totalGoal) * 100) : 0;
  const remainingAmount = Math.max(0, schedule.totalGoal - schedule.savedSoFar);
  const daysRemaining = Math.max(0, 365 - completedEntries.length);
  const todayDayNum = getDayIndexForToday(startDate);

  const handleSaveSettings = async () => {
    if (!user) return;
    setSavingSettings(true);
    try {
      const { data } = await api.put<{ challenge: SavingsChallenge }>('/savings/settings', {
        goalName: goalName.trim() || 'My 365-Day Savings Goal',
        startDate,
        startAmount: Number(startAmount) || 0,
        dailyStep: Number(dailyStep) || 0,
        reverseOrder,
        recalculateSaved: false,
      });
      applyServerChallenge(data.challenge);
      showToast('Personal savings goal saved!');
    } catch (err) {
      showToast(getErrorMessage(err, 'Could not save settings'), 'error');
    } finally {
      setSavingSettings(false);
    }
  };

  const handleToggleDay = async (day: number) => {
    const existingEntry = completedMap.get(day);
    if (existingEntry && !isSavedTodayIst(existingEntry.savedAt)) {
      showToast('Past saved days are locked and can only be edited or removed today (IST).', 'info');
      return;
    }

    if (!user) {
      const exists = completedMap.has(day);
      const nextDays = exists
        ? completedEntries.filter((e) => e.day !== day).map((e) => e.day)
        : [...completedEntries.map((e) => e.day), day];
      setCompletedEntries(
        nextDays.map((d) => ({ day: d, amount: 0, savedAt: new Date().toISOString() }))
      );
      setLocalDraftDays(nextDays);
      try {
        window.localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(nextDays));
      } catch {
        // Ignore
      }
      return;
    }

    setTogglingDay(day);
    try {
      const { data } = await api.post<{
        day: number;
        saved: boolean;
        challenge: SavingsChallenge;
      }>(`/savings/days/${day}/toggle`);
      applyServerChallenge(data.challenge);
    } catch (err) {
      showToast(getErrorMessage(err, 'Could not update day'), 'error');
    } finally {
      setTogglingDay(null);
    }
  };

  const handleImportLocal = async () => {
    if (!user || localDraftDays.length === 0) return;
    setImporting(true);
    try {
      const { data } = await api.post<{
        importedCount: number;
        challenge: SavingsChallenge;
      }>('/savings/import', { days: localDraftDays });
      applyServerChallenge(data.challenge);
      setLocalDraftDays([]);
      window.localStorage.removeItem(LOCAL_STORAGE_KEY);
      showToast(`Imported ${data.importedCount} days into your personal tracker!`);
    } catch (err) {
      showToast(getErrorMessage(err, 'Could not import progress'), 'error');
    } finally {
      setImporting(false);
    }
  };

  const handleReset = async () => {
    if (!confirmReset) {
      setConfirmReset(true);
      return;
    }
    if (!user) {
      setCompletedEntries([]);
      setLocalDraftDays([]);
      setConfirmReset(false);
      try {
        window.localStorage.removeItem(LOCAL_STORAGE_KEY);
      } catch {
        // Ignore
      }
      return;
    }

    setResetting(true);
    try {
      const { data } = await api.post<{ challenge: SavingsChallenge }>('/savings/reset', {
        resetSettings: false,
      });
      applyServerChallenge(data.challenge);
      setConfirmReset(false);
      showToast('Tracker progress reset.', 'info');
    } catch (err) {
      showToast(getErrorMessage(err, 'Could not reset tracker'), 'error');
    } finally {
      setResetting(false);
    }
  };

  const applyTargetGoalSolver = () => {
    const goal = Number(targetGoalInput);
    if (!Number.isFinite(goal) || goal <= 0) {
      showToast('Enter a valid target amount in ₹', 'error');
      return;
    }
    const fixedDaily = Math.round((goal / 365) * 100) / 100;
    setStartAmount(String(fixedDaily));
    setDailyStep('0');
    setReverseOrder(false);
    showToast(`Set to ${formatINR(fixedDaily)}/day to hit ${formatINR(goal)}!`);
  };

  const [rangeStart, rangeEnd] = visibleRange.split('-').map(Number);
  const visibleDays = schedule.days
    .slice(rangeStart - 1, rangeEnd)
    .filter((item) => {
      const isDone = completedMap.has(item.day);
      if (statusFilter === 'saved') return isDone;
      if (statusFilter === 'pending') return !isDone;
      return true;
    });

  const recentActivity = useMemo(() => {
    return [...completedEntries]
      .filter((e) => e.savedAt)
      .sort((a, b) => new Date(b.savedAt).getTime() - new Date(a.savedAt).getTime())
      .slice(0, 6);
  }, [completedEntries]);

  return (
    <div className="space-y-6">
      {/* Sync Mode Banner */}
      {!user ? (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-emerald-200 bg-emerald-50/80 px-4 py-3">
          <div className="flex items-center gap-2.5 text-sm text-emerald-950">
            <Cloud className="h-4 w-4 shrink-0 text-emerald-600" />
            <span>
              <strong>Guest mode:</strong> Progress saves in this browser only. Sign in to sync your
              own personal tracker across devices!
            </span>
          </div>
          <Link
            href="/login?next=/calculators/365-day-savings-challenge"
            className="shrink-0 rounded-xl bg-emerald-600 px-3.5 py-1.5 text-xs font-bold text-white transition hover:bg-emerald-700"
          >
            Sign In to Sync
          </Link>
        </div>
      ) : (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-emerald-200 bg-white px-4 py-3 shadow-sm">
          <div className="flex items-center gap-2.5 text-xs font-semibold text-emerald-800">
            {loadingCloud ? (
              <Loader2 className="h-4 w-4 animate-spin text-emerald-600" />
            ) : (
              <Cloud className="h-4 w-4 text-emerald-600" />
            )}
            Personal Cloud Tracker active for {user.name}
          </div>
          <Link href="/dashboard" className="text-xs font-bold text-emerald-700 hover:underline">
            Back to Dashboard
          </Link>
        </div>
      )}

      {/* Import guest progress prompt */}
      {user && localDraftDays.length > 0 && completedEntries.length === 0 && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3">
          <div className="flex items-center gap-2 text-xs font-medium text-amber-900">
            <Upload className="h-4 w-4 shrink-0 text-amber-700" />
            Found {localDraftDays.length} saved day{localDraftDays.length === 1 ? '' : 's'} from
            this browser. Import them into your personal account?
          </div>
          <button
            type="button"
            disabled={importing}
            onClick={handleImportLocal}
            className="inline-flex items-center gap-1.5 rounded-xl bg-amber-600 px-3.5 py-1.5 text-xs font-bold text-white hover:bg-amber-700 disabled:opacity-60"
          >
            {importing && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
            Import Progress
          </button>
        </div>
      )}

      {/* Top Config + Hero Progress */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-5">
        <div className="space-y-4 rounded-3xl border border-slate-200/80 bg-white p-6 shadow-sm lg:col-span-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-lg font-extrabold text-slate-900">Personal Goal Setup</h2>
            <div className="flex flex-wrap gap-1.5">
              {[
                { label: 'Classic ₹1', start: '1', step: '1' },
                { label: 'Fixed ₹100', start: '100', step: '0' },
                { label: '₹50 + ₹1', start: '50', step: '1' },
                { label: 'Double ₹2', start: '2', step: '2' },
              ].map((preset) => (
                <button
                  key={preset.label}
                  type="button"
                  onClick={() => {
                    setStartAmount(preset.start);
                    setDailyStep(preset.step);
                  }}
                  className="rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-[11px] font-bold text-emerald-800 transition hover:bg-emerald-100"
                >
                  {preset.label}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="sc-goal-name" className="mb-1.5 block text-sm font-semibold text-slate-700">
                Goal Name
              </label>
              <input
                id="sc-goal-name"
                type="text"
                maxLength={80}
                value={goalName}
                onChange={(e) => setGoalName(e.target.value)}
                placeholder="e.g., Goa + Ladakh Fund"
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm font-semibold text-slate-900 outline-none focus:border-emerald-500 focus:bg-white focus:ring-4 focus:ring-emerald-500/10"
              />
            </div>

            <div>
              <label htmlFor="sc-start-date" className="mb-1.5 block text-sm font-semibold text-slate-700">
                Start Date
              </label>
              <div className="relative">
                <Calendar className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  id="sc-start-date"
                  type="date"
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-9 pr-3 text-sm font-semibold text-slate-900 outline-none focus:border-emerald-500 focus:bg-white focus:ring-4 focus:ring-emerald-500/10"
                />
              </div>
            </div>

            <div>
              <label htmlFor="sc-start" className="mb-1.5 block text-sm font-semibold text-slate-700">
                Day 1 Amount (₹)
              </label>
              <input
                id="sc-start"
                type="number"
                min="0"
                value={startAmount}
                onChange={(e) => setStartAmount(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm font-semibold text-slate-900 outline-none focus:border-emerald-500 focus:bg-white focus:ring-4 focus:ring-emerald-500/10"
              />
            </div>

            <div>
              <label htmlFor="sc-step" className="mb-1.5 block text-sm font-semibold text-slate-700">
                Daily Increase (₹/day)
              </label>
              <input
                id="sc-step"
                type="number"
                min="0"
                value={dailyStep}
                onChange={(e) => setDailyStep(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm font-semibold text-slate-900 outline-none focus:border-emerald-500 focus:bg-white focus:ring-4 focus:ring-emerald-500/10"
              />
            </div>
          </div>

          {/* Target Amount Goal Solver */}
          <div className="flex flex-wrap items-center gap-2 rounded-2xl border border-slate-100 bg-slate-50 p-3">
            <Target className="h-4 w-4 shrink-0 text-emerald-600" />
            <input
              type="number"
              min="1"
              value={targetGoalInput}
              onChange={(e) => setTargetGoalInput(e.target.value)}
              placeholder="Target ₹ goal (e.g. 50000)"
              className="flex-1 bg-transparent text-xs font-semibold text-slate-900 outline-none"
            />
            <button
              type="button"
              onClick={applyTargetGoalSolver}
              className="rounded-lg bg-slate-900 px-3 py-1.5 text-[11px] font-bold text-white hover:bg-slate-800"
            >
              Auto-Calculate
            </button>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <label className="flex cursor-pointer items-center gap-2 text-xs font-medium text-slate-700">
              <input
                type="checkbox"
                checked={reverseOrder}
                onChange={(e) => setReverseOrder(e.target.checked)}
                className="h-4 w-4 rounded border-slate-300 accent-emerald-600"
              />
              Reverse order (highest amounts first)
            </label>

            {user && (
              <button
                type="button"
                disabled={savingSettings}
                onClick={handleSaveSettings}
                className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-bold text-white shadow-sm transition hover:bg-emerald-700 disabled:opacity-60"
              >
                {savingSettings ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <Save className="h-3.5 w-3.5" />
                )}
                {savingSettings ? 'Saving...' : 'Save Goal Settings'}
              </button>
            )}
          </div>
        </div>

        {/* Progress Summary Hero */}
        <div className="flex flex-col justify-between rounded-3xl bg-gradient-to-br from-emerald-600 to-teal-700 p-6 text-white shadow-lg shadow-emerald-900/15 lg:col-span-2">
          <div>
            <p className="truncate text-xs font-bold uppercase tracking-wider text-emerald-100">
              {goalName}
            </p>
            <p className="mt-1 text-4xl font-extrabold tracking-tight">
              {formatINR(schedule.totalGoal)}
            </p>
            <p className="mt-1 text-xs text-emerald-100">
              Highest day: {formatINR(schedule.highestDay)} · {daysRemaining} days left
            </p>

            <div className="mt-5 grid grid-cols-2 gap-2.5">
              <div className="rounded-2xl bg-white/15 p-3 backdrop-blur">
                <p className="flex items-center gap-1 text-[10px] font-bold uppercase text-emerald-100">
                  <Flame className="h-3.5 w-3.5 text-amber-300" />
                  Streak
                </p>
                <p className="mt-0.5 text-lg font-extrabold">{schedule.currentStreak}d</p>
                <p className="text-[10px] text-emerald-100">Best: {schedule.longestStreak}d</p>
              </div>
              <div className="rounded-2xl bg-white/15 p-3 backdrop-blur">
                <p className="text-[10px] font-bold uppercase text-emerald-100">Remaining</p>
                <p className="mt-0.5 text-lg font-extrabold">{formatINR(remainingAmount)}</p>
                <p className="text-[10px] text-emerald-100">
                  {completedEntries.length}/365 done
                </p>
              </div>
            </div>
          </div>

          <div className="mt-5 space-y-2.5 rounded-2xl bg-white/15 p-4 backdrop-blur">
            <div className="flex items-center justify-between text-xs font-bold">
              <span>Saved: {formatINR(schedule.savedSoFar)}</span>
              <span>{progressPct.toFixed(1)}%</span>
            </div>
            <div className="h-2.5 w-full overflow-hidden rounded-full bg-white/25">
              <div
                className="h-full rounded-full bg-white transition-all"
                style={{ width: `${progressPct}%` }}
              />
            </div>
            {schedule.nextUnsaved && (
              <button
                type="button"
                disabled={togglingDay === schedule.nextUnsaved.day}
                onClick={() => handleToggleDay(schedule.nextUnsaved!.day)}
                className="mt-1 flex w-full items-center justify-center gap-1.5 rounded-xl bg-white py-2.5 text-xs font-bold text-emerald-800 shadow-sm transition hover:bg-emerald-50 disabled:opacity-60"
              >
                {togglingDay === schedule.nextUnsaved.day ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <Sparkles className="h-3.5 w-3.5" />
                )}
                Mark Day {schedule.nextUnsaved.day} Saved ({formatINR(schedule.nextUnsaved.amount)})
              </button>
            )}
          </div>
        </div>
      </div>

      {/* 12-Month Visual Breakdown */}
      <div className="rounded-3xl border border-slate-200/80 bg-white p-6 shadow-sm">
        <div className="flex items-center justify-between">
          <h3 className="text-base font-extrabold text-slate-900">12-Month Progress Overview</h3>
          <span className="text-xs font-medium text-slate-500">Target vs Saved</span>
        </div>
        <div className="mt-4 grid grid-cols-6 gap-2 sm:grid-cols-12">
          {schedule.monthly.map((m) => (
            <div key={m.label} className="flex flex-col items-center gap-1.5">
              <div
                className="relative flex h-20 w-full items-end overflow-hidden rounded-xl bg-emerald-50"
                title={`${m.label}: ${formatINR(m.saved)} / ${formatINR(m.target)}`}
              >
                <div
                  className="w-full rounded-t-xl bg-gradient-to-t from-emerald-600 to-teal-400 transition-all"
                  style={{ height: `${m.pct}%` }}
                />
              </div>
              <span className="text-[10px] font-bold text-slate-600">{m.label}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Interactive 365-Day Grid */}
      <div className="rounded-3xl border border-slate-200/80 bg-white p-6 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="text-lg font-extrabold text-slate-900">Interactive 365-Day Grid</h3>
            <p className="text-xs text-slate-500">
              {user
                ? 'Every tap syncs straight to your account. Saved days can only be edited or removed on the same day (IST).'
                : 'Stored locally in this browser until you sign in.'}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="flex rounded-xl bg-slate-100 p-1 text-[11px] font-bold">
              {(['all', 'pending', 'saved'] as const).map((f) => (
                <button
                  key={f}
                  type="button"
                  onClick={() => setStatusFilter(f)}
                  className={`rounded-lg px-2.5 py-1 capitalize transition ${
                    statusFilter === f ? 'bg-white text-emerald-700 shadow-sm' : 'text-slate-500'
                  }`}
                >
                  {f}
                </button>
              ))}
            </div>

            <div className="flex flex-wrap gap-1 rounded-xl bg-slate-100 p-1 text-[11px] font-bold">
              {(['1-90', '91-180', '181-270', '271-365'] as const).map((r) => (
                <button
                  key={r}
                  type="button"
                  onClick={() => setVisibleRange(r)}
                  className={`rounded-lg px-2 py-1 transition ${
                    visibleRange === r ? 'bg-white text-emerald-700 shadow-sm' : 'text-slate-500'
                  }`}
                >
                  {r}
                </button>
              ))}
            </div>

            {/* Reset button temporarily commented out to prevent accidental wipes
            {completedEntries.length > 0 && (
              <button
                type="button"
                disabled={resetting}
                onClick={handleReset}
                className={`inline-flex items-center gap-1 rounded-xl px-2.5 py-1.5 text-xs font-bold transition ${
                  confirmReset
                    ? 'bg-rose-600 text-white hover:bg-rose-700'
                    : 'border border-rose-200 bg-rose-50 text-rose-700 hover:bg-rose-100'
                }`}
              >
                {resetting ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <RotateCcw className="h-3.5 w-3.5" />
                )}
                {confirmReset ? 'Confirm Reset' : 'Reset'}
              </button>
            )}
            */}
          </div>
        </div>

        {visibleDays.length === 0 ? (
          <div className="mt-5 rounded-2xl border border-dashed border-slate-200 py-8 text-center text-sm text-slate-500">
            No {statusFilter} days in range {visibleRange}.
          </div>
        ) : (
          <div className="mt-5 grid grid-cols-5 gap-2 sm:grid-cols-9 md:grid-cols-10">
            {visibleDays.map((item) => {
              const savedEntry = completedMap.get(item.day);
              const done = Boolean(savedEntry);
              const isLocked = done && !isSavedTodayIst(savedEntry?.savedAt);
              const isToday = item.day === todayDayNum;
              const isBusy = togglingDay === item.day;
              const displayAmount =
                done && user && savedEntry && savedEntry.amount >= 0
                  ? savedEntry.amount
                  : item.amount;

              return (
                <button
                  key={item.day}
                  type="button"
                  disabled={isBusy || isLocked}
                  onClick={() => handleToggleDay(item.day)}
                  title={`Day ${item.day}${item.dateLabel ? ` (${item.dateLabel})` : ''}: ${formatINR(displayAmount)}${isLocked ? ' — Locked (past date)' : done ? ' — Tap to undo (today only)' : ''}`}
                  className={`relative flex flex-col items-center justify-center rounded-xl border px-1 py-2 text-center transition ${
                    isLocked
                      ? 'cursor-not-allowed border-emerald-600/80 bg-emerald-700/95 text-white shadow-sm'
                      : done
                        ? 'border-emerald-500 bg-emerald-600 text-white shadow-sm'
                        : isToday
                          ? 'border-amber-400 bg-amber-50 text-amber-950 ring-2 ring-amber-400/30'
                          : 'border-slate-200 bg-slate-50 text-slate-700 hover:border-emerald-300 hover:bg-emerald-50/60'
                  }`}
                >
                  {isBusy ? (
                    <Loader2 className="h-3 w-3 animate-spin" />
                  ) : isLocked ? (
                    <Lock className="absolute right-1 top-1 h-2.5 w-2.5 opacity-90" />
                  ) : done ? (
                    <Check className="absolute right-1 top-1 h-2.5 w-2.5 stroke-[3]" />
                  ) : null}
                  <span
                    className={`text-[10px] font-bold ${
                      done ? 'text-emerald-100' : isToday ? 'text-amber-700' : 'text-slate-400'
                    }`}
                  >
                    D{item.day}
                  </span>
                  <span className="mt-0.5 text-[11px] font-extrabold">
                    ₹{displayAmount % 1 === 0 ? displayAmount : displayAmount.toFixed(1)}
                  </span>
                  {item.dateLabel && (
                    <span
                      className={`text-[9px] leading-tight ${
                        done ? 'text-emerald-100/80' : 'text-slate-400'
                      }`}
                    >
                      {item.dateLabel}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Recent Saved Activity (Authenticated Personal Tracker) */}
      {user && recentActivity.length > 0 && (
        <div className="rounded-3xl border border-slate-200/80 bg-white p-6 shadow-sm">
          <h3 className="text-base font-extrabold text-slate-900">Recent Saved Activity</h3>
          <div className="mt-3 divide-y divide-slate-100">
            {recentActivity.map((entry) => (
              <div
                key={`${entry.day}-${entry.savedAt}`}
                className="flex items-center justify-between py-2.5 text-sm"
              >
                <div className="flex items-center gap-2.5">
                  <span className="flex h-7 w-7 items-center justify-center rounded-full bg-emerald-50 text-xs font-extrabold text-emerald-700">
                    {entry.day}
                  </span>
                  <div>
                    <p className="text-xs font-bold text-slate-900">Day {entry.day} completed</p>
                    <p className="text-[11px] text-slate-500">
                      {new Date(entry.savedAt).toLocaleDateString('en-IN', {
                        day: 'numeric',
                        month: 'short',
                        year: 'numeric',
                      })}
                    </p>
                  </div>
                </div>
                <span className="text-sm font-extrabold text-emerald-700">
                  +{formatINR(entry.amount)}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
