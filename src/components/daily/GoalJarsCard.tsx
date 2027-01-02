'use client';

import React, { useState } from 'react';
import {
  CheckCircle2,
  Coffee,
  Coins,
  Gift,
  Loader2,
  Plus,
  Sparkles,
  Target,
  Trash2,
} from 'lucide-react';
import { api, getErrorMessage } from '@/lib/api';
import { formatINR } from '@/lib/format';
import { useToast } from '@/components/Toast';
import type { DailyMystery, GoalJar } from '@/types';

interface Props {
  jars: GoalJar[];
  mystery: DailyMystery;
  onUpdated: (jars: GoalJar[], mystery: DailyMystery) => void;
}

export function GoalJarsCard({ jars, mystery, onUpdated }: Props) {
  const { showToast } = useToast();

  const [revealed, setRevealed] = useState(mystery.claimed);
  const [selectedJarId, setSelectedJarId] = useState(jars[0]?._id || '');
  const [busyAction, setBusyAction] = useState<string | null>(null);

  const [showCreate, setShowCreate] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newTarget, setNewTarget] = useState('5000');
  const [newSkipLabel, setNewSkipLabel] = useState('Skip Coffee / Junk');
  const [newSkipAmount, setNewSkipAmount] = useState('50');

  const [customJarId, setCustomJarId] = useState<string | null>(null);
  const [customAmount, setCustomAmount] = useState('');

  const activeTargetJarId =
    jars.some((j) => j._id === selectedJarId) ? selectedJarId : jars[0]?._id || '';

  const handleDeposit = async (
    jarId: string,
    payload: { type: 'skip' | 'roundup' | 'mystery' | 'custom'; amount?: number; label?: string },
    key: string
  ) => {
    setBusyAction(key);
    try {
      const { data } = await api.post<{
        depositedAmount: number;
        goalJars: GoalJar[];
        dailyMystery: DailyMystery;
      }>(`/daily/jars/${jarId}/deposit`, payload);
      onUpdated(data.goalJars, data.dailyMystery);
      if (payload.type === 'mystery') setRevealed(true);
      if (payload.type === 'custom') {
        setCustomJarId(null);
        setCustomAmount('');
      }
      showToast(`Added ${formatINR(data.depositedAmount)} to your Goal Jar!`);
    } catch (err) {
      showToast(getErrorMessage(err, 'Could not deposit to jar'), 'error');
    } finally {
      setBusyAction(null);
    }
  };

  const handleCreateJar = async (e: React.FormEvent) => {
    e.preventDefault();
    const target = Number(newTarget);
    const skipAmt = Number(newSkipAmount);
    if (!newTitle.trim() || !Number.isFinite(target) || target < 10) {
      showToast('Enter jar name and target >= ₹10', 'error');
      return;
    }
    setBusyAction('create-jar');
    try {
      const { data } = await api.post<{ goalJars?: GoalJar[]; jars?: GoalJar[]; dailyMystery: DailyMystery }>(
        '/daily/jars',
        {
          title: newTitle.trim(),
          targetAmount: target,
          skipPresetTitle: newSkipLabel.trim() || 'Skip Coffee / Snack',
          skipPresetAmount: Number.isFinite(skipAmt) && skipAmt >= 1 ? skipAmt : 50,
        }
      );
      const updatedJars = data.jars || data.goalJars || [];
      onUpdated(updatedJars, data.dailyMystery);
      if (updatedJars.length > 0) {
        setSelectedJarId(updatedJars[updatedJars.length - 1]._id);
      }
      setNewTitle('');
      setShowCreate(false);
      showToast('Created Goal Jar!');
    } catch (err) {
      showToast(getErrorMessage(err, 'Could not create Goal Jar'), 'error');
    } finally {
      setBusyAction(null);
    }
  };

  const handleDeleteJar = async (jarId: string) => {
    setBusyAction(`del-${jarId}`);
    try {
      const { data } = await api.delete<{ goalJars: GoalJar[]; dailyMystery: DailyMystery }>(
        `/daily/jars/${jarId}`
      );
      onUpdated(data.goalJars, data.dailyMystery);
      showToast('Goal Jar deleted', 'info');
    } catch (err) {
      showToast(getErrorMessage(err, 'Could not delete jar'), 'error');
    } finally {
      setBusyAction(null);
    }
  };

  return (
    <section className="space-y-4 rounded-3xl border border-teal-200/80 bg-white p-4 shadow-sm">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-teal-50 text-teal-700">
            <Target className="h-5 w-5" />
          </div>
          <div>
            <h2 className="text-sm font-extrabold text-slate-900">
              Micro Goal Jars & Daily Mystery
            </h2>
            <p className="text-[11px] text-slate-500">Save via Coffee-Skip, Round-Ups & Mystery Cards</p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => setShowCreate((prev) => !prev)}
          className="inline-flex items-center gap-1 rounded-xl border border-teal-200 bg-teal-50 px-2.5 py-1.5 text-xs font-bold text-teal-800 transition hover:bg-teal-100"
        >
          <Plus className="h-3.5 w-3.5" />
          New Jar
        </button>
      </div>

      {/* Daily Mystery Save Card */}
      <div className="relative overflow-hidden rounded-2xl border border-violet-200 bg-gradient-to-r from-violet-600 via-indigo-600 to-teal-600 p-4 text-white">
        <div className="flex items-center justify-between gap-3">
          <div className="min-w-0">
            <p className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider text-violet-100">
              <Sparkles className="h-3 w-3" />
              Today&apos;s Mystery Micro-Save
            </p>
            {revealed || mystery.claimed ? (
              <p className="mt-1 text-2xl font-extrabold">{formatINR(mystery.amount)}</p>
            ) : (
              <p className="mt-1 text-base font-extrabold">Tap to reveal today&apos;s bonus</p>
            )}
          </div>

          {mystery.claimed ? (
            <span className="inline-flex shrink-0 items-center gap-1 rounded-xl bg-white/20 px-3 py-2 text-xs font-bold text-white">
              <CheckCircle2 className="h-4 w-4" />
              Claimed
            </span>
          ) : !revealed ? (
            <button
              type="button"
              onClick={() => setRevealed(true)}
              className="inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-white px-3.5 py-2 text-xs font-extrabold text-indigo-700 shadow-sm transition hover:bg-violet-50"
            >
              <Gift className="h-4 w-4" />
              Reveal
            </button>
          ) : (
            <button
              type="button"
              disabled={!activeTargetJarId || busyAction === 'mystery'}
              onClick={() =>
                activeTargetJarId &&
                handleDeposit(activeTargetJarId, { type: 'mystery' }, 'mystery')
              }
              className="inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-white px-3.5 py-2 text-xs font-extrabold text-indigo-700 shadow-sm transition hover:bg-violet-50 disabled:opacity-60"
            >
              {busyAction === 'mystery' ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <Plus className="h-3.5 w-3.5" />
              )}
              Save to Jar
            </button>
          )}
        </div>

        {revealed && !mystery.claimed && jars.length > 1 && (
          <div className="mt-2.5 flex items-center gap-2 text-[11px]">
            <span className="text-violet-100">Target jar:</span>
            <select
              value={activeTargetJarId}
              onChange={(e) => setSelectedJarId(e.target.value)}
              className="rounded-lg bg-white/20 px-2 py-1 text-xs font-bold text-white outline-none"
            >
              {jars.map((j) => (
                <option key={j._id} value={j._id} className="text-slate-900">
                  {j.title}
                </option>
              ))}
            </select>
          </div>
        )}
      </div>

      {/* Create New Goal Jar Form */}
      {showCreate && (
        <form
          onSubmit={handleCreateJar}
          className="space-y-2.5 rounded-2xl border border-teal-200 bg-teal-50/60 p-3"
        >
          <div className="grid grid-cols-2 gap-2">
            <input
              type="text"
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
              placeholder="Goal name (e.g. Goa Trip)"
              className="rounded-xl border border-teal-200 bg-white px-3 py-2 text-xs font-semibold text-slate-900 outline-none focus:border-teal-500"
            />
            <input
              type="number"
              min={10}
              value={newTarget}
              onChange={(e) => setNewTarget(e.target.value)}
              placeholder="Target ₹"
              className="rounded-xl border border-teal-200 bg-white px-3 py-2 text-xs font-bold text-slate-900 outline-none focus:border-teal-500"
            />
          </div>
          <div className="grid grid-cols-3 gap-2">
            <input
              type="text"
              value={newSkipLabel}
              onChange={(e) => setNewSkipLabel(e.target.value)}
              placeholder="Skip habit label"
              className="col-span-2 rounded-xl border border-teal-200 bg-white px-3 py-2 text-xs font-medium text-slate-900 outline-none focus:border-teal-500"
            />
            <input
              type="number"
              min={1}
              value={newSkipAmount}
              onChange={(e) => setNewSkipAmount(e.target.value)}
              placeholder="Skip ₹"
              className="rounded-xl border border-teal-200 bg-white px-3 py-2 text-xs font-bold text-slate-900 outline-none focus:border-teal-500"
            />
          </div>
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setShowCreate(false)}
              className="rounded-xl px-3 py-1.5 text-xs font-semibold text-slate-600 hover:bg-white"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={busyAction === 'create-jar'}
              className="inline-flex items-center gap-1 rounded-xl bg-teal-600 px-3.5 py-1.5 text-xs font-bold text-white transition hover:bg-teal-700"
            >
              {busyAction === 'create-jar' && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
              Create Jar
            </button>
          </div>
        </form>
      )}

      {/* Goal Jar List */}
      {jars.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-200 p-5 text-center text-xs text-slate-500">
          Create a Goal Jar above to start saving from skipped snacks & round-ups.
        </div>
      ) : (
        <div className="space-y-3">
          {jars.map((jar) => {
            const pct =
              jar.targetAmount > 0
                ? Math.min(100, Math.round((jar.savedAmount / jar.targetAmount) * 100))
                : 0;
            const skipKey = `skip-${jar._id}`;
            const roundKey = `round-${jar._id}`;
            const isCustomOpen = customJarId === jar._id;

            return (
              <div
                key={jar._id}
                className="space-y-2.5 rounded-2xl border border-slate-200/80 bg-slate-50/70 p-3.5"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <h3 className="truncate text-sm font-bold text-slate-900">{jar.title}</h3>
                    <p className="text-xs font-semibold text-teal-700">
                      {formatINR(jar.savedAmount)}{' '}
                      <span className="font-normal text-slate-500">
                        / {formatINR(jar.targetAmount)} ({pct}%)
                      </span>
                    </p>
                  </div>
                  <button
                    type="button"
                    disabled={busyAction === `del-${jar._id}`}
                    onClick={() => handleDeleteJar(jar._id)}
                    className="rounded-lg p-1 text-slate-400 transition hover:bg-rose-50 hover:text-rose-600"
                    aria-label={`Delete ${jar.title}`}
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>

                <div className="h-2 w-full overflow-hidden rounded-full bg-slate-200">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-teal-500 to-emerald-500 transition-all"
                    style={{ width: `${pct}%` }}
                  />
                </div>

                <div className="flex flex-wrap gap-1.5">
                  <button
                    type="button"
                    disabled={Boolean(busyAction)}
                    onClick={() =>
                      handleDeposit(
                        jar._id,
                        {
                          type: 'skip',
                          amount: jar.skipPresetAmount,
                          label: jar.skipPresetTitle,
                        },
                        skipKey
                      )
                    }
                    className="inline-flex items-center gap-1 rounded-xl border border-emerald-200 bg-white px-2.5 py-1.5 text-[11px] font-bold text-emerald-800 transition hover:bg-emerald-50 disabled:opacity-60"
                  >
                    {busyAction === skipKey ? (
                      <Loader2 className="h-3 w-3 animate-spin" />
                    ) : (
                      <Coffee className="h-3 w-3 text-emerald-600" />
                    )}
                    {jar.skipPresetTitle} (+{formatINR(jar.skipPresetAmount)})
                  </button>

                  <button
                    type="button"
                    disabled={Boolean(busyAction)}
                    onClick={() =>
                      handleDeposit(
                        jar._id,
                        { type: 'roundup', amount: 10, label: 'Spare Change Round-Up' },
                        roundKey
                      )
                    }
                    className="inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-white px-2.5 py-1.5 text-[11px] font-bold text-slate-700 transition hover:bg-slate-100 disabled:opacity-60"
                  >
                    {busyAction === roundKey ? (
                      <Loader2 className="h-3 w-3 animate-spin" />
                    ) : (
                      <Coins className="h-3 w-3 text-amber-500" />
                    )}
                    +₹10 Round-Up
                  </button>

                  <button
                    type="button"
                    onClick={() => setCustomJarId(isCustomOpen ? null : jar._id)}
                    className="inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-white px-2.5 py-1.5 text-[11px] font-bold text-slate-600 transition hover:bg-slate-100"
                  >
                    <Plus className="h-3 w-3" />
                    Custom
                  </button>
                </div>

                {isCustomOpen && (
                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      const amt = Number(customAmount);
                      if (!Number.isFinite(amt) || amt < 1) {
                        showToast('Enter amount >= ₹1', 'error');
                        return;
                      }
                      handleDeposit(
                        jar._id,
                        { type: 'custom', amount: amt, label: 'Manual Deposit' },
                        `custom-${jar._id}`
                      );
                    }}
                    className="flex gap-2 pt-1"
                  >
                    <input
                      type="number"
                      min={1}
                      value={customAmount}
                      onChange={(e) => setCustomAmount(e.target.value)}
                      placeholder="₹ Amount"
                      className="flex-1 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-bold text-slate-900 outline-none focus:border-teal-500"
                    />
                    <button
                      type="submit"
                      disabled={busyAction === `custom-${jar._id}`}
                      className="rounded-xl bg-slate-900 px-3 py-1.5 text-xs font-bold text-white"
                    >
                      Save
                    </button>
                  </form>
                )}
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}
