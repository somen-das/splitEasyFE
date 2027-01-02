'use client';

import React, { useState } from 'react';
import {
  Check,
  Edit3,
  Loader2,
  Plus,
  Trash2,
  TrendingDown,
  TrendingUp,
  Wallet,
} from 'lucide-react';
import { api, getErrorMessage } from '@/lib/api';
import { formatINR, formatRelativeDate } from '@/lib/format';
import { useToast } from '@/components/Toast';
import type { PersonalExpenseCategory, PocketMetrics, StreakState } from '@/types';

const QUICK_SPEND_CHIPS: Array<{
  title: string;
  amount: number;
  category: PersonalExpenseCategory;
}> = [
  { title: 'Chai / Coffee', amount: 20, category: 'tea' },
  { title: 'Auto / Metro', amount: 40, category: 'travel' },
  { title: 'Snacks', amount: 50, category: 'food' },
  { title: 'Lunch / Meal', amount: 120, category: 'food' },
  { title: 'Groceries', amount: 150, category: 'groceries' },
];

const CATEGORIES: Array<{ id: PersonalExpenseCategory; label: string }> = [
  { id: 'tea', label: 'Chai' },
  { id: 'food', label: 'Food' },
  { id: 'travel', label: 'Travel' },
  { id: 'groceries', label: 'Groceries' },
  { id: 'shopping', label: 'Shopping' },
  { id: 'other', label: 'Other' },
];

interface Props {
  pocket: PocketMetrics;
  onPocketUpdated: (pocket: PocketMetrics, streak?: StreakState) => void;
}

export function DailyPocketMeterCard({ pocket, onPocketUpdated }: Props) {
  const { showToast } = useToast();

  const [editingBudget, setEditingBudget] = useState(pocket.monthlyBudget <= 0);
  const [budgetInput, setBudgetInput] = useState(
    pocket.monthlyBudget > 0 ? String(pocket.monthlyBudget) : '10000'
  );
  const [savingBudget, setSavingBudget] = useState(false);

  const [showCustomForm, setShowCustomForm] = useState(false);
  const [customTitle, setCustomTitle] = useState('');
  const [customAmount, setCustomAmount] = useState('');
  const [customCategory, setCustomCategory] = useState<PersonalExpenseCategory>('food');
  const [addingKey, setAddingKey] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const handleSaveBudget = async (e: React.FormEvent) => {
    e.preventDefault();
    const val = Number(budgetInput);
    if (!Number.isFinite(val) || val < 0) {
      showToast('Enter a valid monthly budget', 'error');
      return;
    }
    setSavingBudget(true);
    try {
      const { data } = await api.put<{ pocket: PocketMetrics }>('/daily/budget', {
        monthlyBudget: val,
      });
      onPocketUpdated(data.pocket);
      setEditingBudget(false);
      showToast('Monthly budget updated!');
    } catch (err) {
      showToast(getErrorMessage(err, 'Could not update budget'), 'error');
    } finally {
      setSavingBudget(false);
    }
  };

  const handleAddSpend = async (
    title: string,
    amount: number,
    category: PersonalExpenseCategory,
    key: string
  ) => {
    setAddingKey(key);
    try {
      const { data } = await api.post<{ pocket: PocketMetrics; streak: StreakState }>(
        '/daily/expenses',
        { title, amount, category }
      );
      onPocketUpdated(data.pocket, data.streak);
      showToast(`Logged ${title} (${formatINR(amount)})`);
      if (key === 'custom') {
        setCustomTitle('');
        setCustomAmount('');
        setShowCustomForm(false);
      }
    } catch (err) {
      showToast(getErrorMessage(err, 'Could not log expense'), 'error');
    } finally {
      setAddingKey(null);
    }
  };

  const handleDeleteSpend = async (id: string) => {
    setDeletingId(id);
    try {
      const { data } = await api.delete<{ pocket: PocketMetrics }>(`/daily/expenses/${id}`);
      onPocketUpdated(data.pocket);
      showToast('Removed personal spend', 'info');
    } catch (err) {
      showToast(getErrorMessage(err, 'Could not delete expense'), 'error');
    } finally {
      setDeletingId(null);
    }
  };

  const isOverToday = pocket.monthlyBudget > 0 && pocket.remainingToday < 0;
  const pctUsedToday =
    pocket.dailyAllowanceToday > 0
      ? Math.min(100, Math.round((pocket.todaySpent / pocket.dailyAllowanceToday) * 100))
      : 0;

  return (
    <section className="overflow-hidden rounded-3xl border border-emerald-200/80 bg-white shadow-sm">
      {/* Top Safe-to-Spend Hero */}
      <div
        className={`relative p-5 text-white ${
          isOverToday
            ? 'bg-gradient-to-br from-rose-600 via-rose-600 to-orange-600'
            : 'bg-gradient-to-br from-emerald-600 via-emerald-600 to-teal-700'
        }`}
      >
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-emerald-100">
              <Wallet className="h-3.5 w-3.5" />
              Today&apos;s Safe-to-Spend
            </p>
            {pocket.monthlyBudget > 0 ? (
              <>
                <p className="mt-1 text-3xl font-extrabold tracking-tight">
                  {isOverToday
                    ? `-${formatINR(Math.abs(pocket.remainingToday))}`
                    : formatINR(pocket.remainingToday)}
                </p>
                <p className="mt-0.5 text-xs text-white/85">
                  {isOverToday
                    ? `Over today's ${formatINR(pocket.dailyAllowanceToday)} limit · tomorrow adjusts automatically`
                    : `Of ${formatINR(pocket.dailyAllowanceToday)} daily limit · ${pocket.daysRemainingInMonth}d left in month`}
                </p>
              </>
            ) : (
              <p className="mt-1 text-base font-bold text-white/95">
                Set your monthly budget to unlock your daily spend limit
              </p>
            )}
          </div>

          <button
            type="button"
            onClick={() => {
              setBudgetInput(pocket.monthlyBudget > 0 ? String(pocket.monthlyBudget) : '10000');
              setEditingBudget((prev) => !prev);
            }}
            className="inline-flex shrink-0 items-center gap-1 rounded-xl bg-white/15 px-2.5 py-1.5 text-xs font-bold text-white backdrop-blur transition hover:bg-white/25"
          >
            <Edit3 className="h-3.5 w-3.5" />
            {pocket.monthlyBudget > 0 ? 'Budget' : 'Set'}
          </button>
        </div>

        {pocket.monthlyBudget > 0 && (
          <>
            <div className="mt-3.5 h-2 w-full overflow-hidden rounded-full bg-black/20">
              <div
                className="h-full rounded-full bg-white transition-all duration-300"
                style={{ width: `${pctUsedToday}%` }}
              />
            </div>

            <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-[11px] font-semibold">
              <span>Spent today: {formatINR(pocket.todaySpent)}</span>
              <span>
                Month left: {formatINR(pocket.remainingMonthBudget)} / {formatINR(pocket.monthlyBudget)}
              </span>
            </div>

            {Math.abs(pocket.rolloverBonus) >= 1 && (
              <div className="mt-2.5 inline-flex items-center gap-1.5 rounded-full bg-white/15 px-2.5 py-1 text-[11px] font-bold">
                {pocket.rolloverBonus > 0 ? (
                  <>
                    <TrendingUp className="h-3.5 w-3.5 text-emerald-200" />
                    +{formatINR(pocket.rolloverBonus)}/day rollover bonus saved from earlier days
                  </>
                ) : (
                  <>
                    <TrendingDown className="h-3.5 w-3.5 text-amber-200" />
                    {formatINR(Math.abs(pocket.rolloverBonus))}/day below baseline due to earlier spend
                  </>
                )}
              </div>
            )}
          </>
        )}
      </div>

      <div className="space-y-4 p-4">
        {/* Inline Budget Editor */}
        {editingBudget && (
          <form
            onSubmit={handleSaveBudget}
            className="flex flex-wrap items-center gap-2 rounded-2xl border border-emerald-200 bg-emerald-50/70 p-3"
          >
            <label className="text-xs font-bold text-emerald-950" htmlFor="monthly-budget-input">
              Monthly Personal Budget (₹):
            </label>
            <div className="flex w-full gap-2">
              <input
                id="monthly-budget-input"
                type="number"
                min={0}
                step="100"
                value={budgetInput}
                onChange={(e) => setBudgetInput(e.target.value)}
                placeholder="e.g. 10000"
                className="flex-1 rounded-xl border border-emerald-200 bg-white px-3 py-2 text-sm font-bold text-slate-900 outline-none focus:border-emerald-500"
              />
              <button
                type="submit"
                disabled={savingBudget}
                className="inline-flex items-center gap-1 rounded-xl bg-emerald-600 px-3.5 py-2 text-xs font-bold text-white transition hover:bg-emerald-700 disabled:opacity-60"
              >
                {savingBudget ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <Check className="h-3.5 w-3.5" />
                )}
                Save
              </button>
            </div>
          </form>
        )}

        {/* 1-Tap Quick Expense Chips */}
        <div>
          <div className="mb-2 flex items-center justify-between">
            <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
              1-Tap Quick Log (Today)
            </p>
            <button
              type="button"
              onClick={() => setShowCustomForm((prev) => !prev)}
              className="inline-flex items-center gap-1 text-xs font-bold text-emerald-700 hover:text-emerald-800"
            >
              <Plus className="h-3.5 w-3.5" />
              {showCustomForm ? 'Close' : 'Custom'}
            </button>
          </div>

          <div className="flex flex-wrap gap-2">
            {QUICK_SPEND_CHIPS.map((chip) => {
              const key = `${chip.title}-${chip.amount}`;
              const isBusy = addingKey === key;
              return (
                <button
                  key={key}
                  type="button"
                  disabled={Boolean(addingKey)}
                  onClick={() => handleAddSpend(chip.title, chip.amount, chip.category, key)}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-bold text-slate-700 transition hover:border-emerald-300 hover:bg-emerald-50 hover:text-emerald-800 active:scale-95 disabled:opacity-60"
                >
                  {isBusy ? (
                    <Loader2 className="h-3 w-3 animate-spin" />
                  ) : (
                    <Plus className="h-3 w-3 text-emerald-600" />
                  )}
                  {chip.title} · {formatINR(chip.amount)}
                </button>
              );
            })}
          </div>
        </div>

        {/* Custom Spend Form */}
        {showCustomForm && (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              const amt = Number(customAmount);
              if (!customTitle.trim() || !Number.isFinite(amt) || amt <= 0) {
                showToast('Enter title and amount > 0', 'error');
                return;
              }
              handleAddSpend(customTitle.trim(), amt, customCategory, 'custom');
            }}
            className="space-y-2.5 rounded-2xl border border-slate-200 bg-slate-50 p-3"
          >
            <div className="grid grid-cols-3 gap-2">
              <input
                type="text"
                value={customTitle}
                onChange={(e) => setCustomTitle(e.target.value)}
                placeholder="What did you spend on?"
                className="col-span-2 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-900 outline-none focus:border-emerald-500"
              />
              <input
                type="number"
                min={1}
                step="any"
                value={customAmount}
                onChange={(e) => setCustomAmount(e.target.value)}
                placeholder="₹ Amount"
                className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-bold text-slate-900 outline-none focus:border-emerald-500"
              />
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap gap-1">
                {CATEGORIES.map((cat) => (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => setCustomCategory(cat.id)}
                    className={`rounded-lg px-2 py-1 text-[11px] font-semibold transition ${
                      customCategory === cat.id
                        ? 'bg-emerald-600 text-white'
                        : 'bg-white text-slate-600 hover:bg-slate-100'
                    }`}
                  >
                    {cat.label}
                  </button>
                ))}
              </div>
              <button
                type="submit"
                disabled={addingKey === 'custom'}
                className="inline-flex items-center gap-1 rounded-xl bg-slate-900 px-3.5 py-1.5 text-xs font-bold text-white transition hover:bg-slate-800 disabled:opacity-60"
              >
                {addingKey === 'custom' && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                Log Spend
              </button>
            </div>
          </form>
        )}

        {/* Today's Personal Expenses */}
        {pocket.todayExpenses.length > 0 && (
          <div className="space-y-1.5 pt-1">
            <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
              Logged Today ({pocket.todayExpenses.length})
            </p>
            <div className="divide-y divide-slate-100 overflow-hidden rounded-2xl border border-slate-100 bg-slate-50/50">
              {pocket.todayExpenses.map((item) => (
                <div key={item._id} className="flex items-center justify-between gap-2 px-3 py-2">
                  <div className="min-w-0">
                    <p className="truncate text-xs font-bold text-slate-800">{item.title}</p>
                    <p className="text-[10px] capitalize text-slate-400">
                      {item.category} · {formatRelativeDate(item.createdAt)}
                    </p>
                  </div>
                  <div className="flex shrink-0 items-center gap-2">
                    <span className="text-xs font-extrabold text-slate-900">
                      {formatINR(item.amount)}
                    </span>
                    <button
                      type="button"
                      disabled={deletingId === item._id}
                      onClick={() => handleDeleteSpend(item._id)}
                      className="rounded-lg p-1 text-slate-400 transition hover:bg-rose-50 hover:text-rose-600"
                      aria-label={`Delete ${item.title}`}
                    >
                      {deletingId === item._id ? (
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      ) : (
                        <Trash2 className="h-3.5 w-3.5" />
                      )}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
