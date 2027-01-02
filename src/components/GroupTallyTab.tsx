'use client';

import React, { useState } from 'react';
import {
  Check,
  Loader2,
  Lock,
  Minus,
  Plus,
  Receipt,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { api, getErrorMessage } from '@/lib/api';
import { formatINR } from '@/lib/format';
import { useToast } from '@/components/Toast';
import type { GroupMember, TallyItem } from '@/types';

const TALLY_PRESETS = [
  { title: 'Water Jar', unitPrice: 30 },
  { title: 'Milk (1L)', unitPrice: 66 },
  { title: 'Morning Chai', unitPrice: 20 },
  { title: 'Tiffin / Meal', unitPrice: 80 },
];

interface Props {
  groupId: string;
  members: GroupMember[];
  currentUserId: string;
  items: TallyItem[];
  isClosed: boolean;
  onRefresh: () => Promise<void>;
  onConvertedToExpense: () => Promise<void>;
}

export function GroupTallyTab({
  groupId,
  members,
  currentUserId,
  items,
  isClosed,
  onRefresh,
  onConvertedToExpense,
}: Props) {
  const { showToast } = useToast();

  const [showAdd, setShowAdd] = useState(false);
  const [title, setTitle] = useState('');
  const [unitPrice, setUnitPrice] = useState('');
  const [creating, setCreating] = useState(false);

  const [tappingKey, setTappingKey] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const [convertItem, setConvertItem] = useState<TallyItem | null>(null);
  const [convertAmount, setConvertAmount] = useState('');
  const [convertPaidBy, setConvertPaidBy] = useState(currentUserId);
  const [convertSplitIds, setConvertSplitIds] = useState<string[]>(() =>
    members.map((m) => m.userId)
  );
  const [converting, setConverting] = useState(false);

  const handleCreate = async (presetTitle?: string, presetPrice?: number) => {
    const finalTitle = (presetTitle ?? title).trim();
    const finalPrice = presetPrice !== undefined ? presetPrice : Number(unitPrice || 0);
    if (!finalTitle) {
      showToast('Enter a tally tracker name', 'error');
      return;
    }
    if (!Number.isFinite(finalPrice) || finalPrice < 0) {
      showToast('Enter a valid unit price >= 0', 'error');
      return;
    }

    setCreating(true);
    try {
      await api.post(`/groups/${groupId}/tally`, {
        title: finalTitle,
        unitPrice: finalPrice,
      });
      setTitle('');
      setUnitPrice('');
      setShowAdd(false);
      showToast(`Added "${finalTitle}" daily tally!`);
      await onRefresh();
    } catch (err) {
      showToast(getErrorMessage(err, 'Could not create tally item'), 'error');
    } finally {
      setCreating(false);
    }
  };

  const handleTap = async (itemId: string, delta: 1 | -1) => {
    if (isClosed) return;
    const key = `${itemId}-${delta}`;
    setTappingKey(key);
    try {
      await api.post(`/groups/${groupId}/tally/${itemId}/tap`, { delta });
      await onRefresh();
    } catch (err) {
      showToast(getErrorMessage(err, 'Could not update tally'), 'error');
    } finally {
      setTappingKey(null);
    }
  };

  const handleDelete = async (itemId: string) => {
    if (isClosed) return;
    setDeletingId(itemId);
    try {
      await api.delete(`/groups/${groupId}/tally/${itemId}`);
      showToast('Tally tracker removed', 'info');
      await onRefresh();
    } catch (err) {
      showToast(getErrorMessage(err, 'Could not remove tracker'), 'error');
    } finally {
      setDeletingId(null);
    }
  };

  const openConvert = (item: TallyItem) => {
    setConvertItem(item);
    const suggested = item.unitPrice > 0 ? item.count * item.unitPrice : 0;
    setConvertAmount(suggested > 0 ? String(Math.round(suggested * 100) / 100) : '');
    setConvertPaidBy(currentUserId);
    setConvertSplitIds(members.map((m) => m.userId));
  };

  const toggleSplitMember = (uid: string) => {
    setConvertSplitIds((prev) =>
      prev.includes(uid) ? prev.filter((id) => id !== uid) : [...prev, uid]
    );
  };

  const handleConvertSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!convertItem) return;
    const amt = Number(convertAmount);
    if (!Number.isFinite(amt) || amt <= 0) {
      showToast('Enter a valid total bill amount', 'error');
      return;
    }
    if (convertSplitIds.length === 0) {
      showToast('Select at least one member to split', 'error');
      return;
    }

    setConverting(true);
    try {
      await api.post(`/groups/${groupId}/tally/${convertItem._id}/convert`, {
        amount: amt,
        paidBy: convertPaidBy,
        splitBetween: convertSplitIds,
      });
      setConvertItem(null);
      showToast('Converted tally into group bill!');
      await onConvertedToExpense();
    } catch (err) {
      showToast(getErrorMessage(err, 'Could not convert tally'), 'error');
    } finally {
      setConverting(false);
    }
  };

  return (
    <div className="space-y-4">
      {/* Header / Explainer Card */}
      <section className="rounded-3xl border border-emerald-200/80 bg-gradient-to-br from-emerald-50 via-white to-teal-50 p-4 shadow-sm">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-emerald-700">
              <Sparkles className="h-3.5 w-3.5" />
              Hostel · Flat · Mess Micro-Ledger
            </p>
            <h2 className="mt-1 text-sm font-extrabold text-slate-900">
              1-Tap Daily Tally Board
            </h2>
            <p className="mt-0.5 text-xs text-slate-600">
              Tap <span className="font-bold">+1</span> every day for milk, water jars, chai, or tiffin — convert to a shared bill whenever you settle!
            </p>
          </div>
          {!isClosed && (
            <button
              type="button"
              onClick={() => setShowAdd((prev) => !prev)}
              className="inline-flex shrink-0 items-center gap-1 rounded-xl bg-emerald-600 px-3 py-2 text-xs font-bold text-white shadow-sm transition hover:bg-emerald-700"
            >
              <Plus className="h-3.5 w-3.5 stroke-[2.5]" />
              Add Item
            </button>
          )}
        </div>

        {!isClosed && items.length === 0 && !showAdd && (
          <div className="mt-3 flex flex-wrap gap-1.5">
            {TALLY_PRESETS.map((preset) => (
              <button
                key={preset.title}
                type="button"
                disabled={creating}
                onClick={() => handleCreate(preset.title, preset.unitPrice)}
                className="inline-flex items-center gap-1 rounded-xl border border-emerald-200 bg-white px-2.5 py-1.5 text-xs font-bold text-emerald-800 transition hover:bg-emerald-50 disabled:opacity-60"
              >
                <Plus className="h-3 w-3" />
                {preset.title} ({formatINR(preset.unitPrice)})
              </button>
            ))}
          </div>
        )}
      </section>

      {/* Add Tally Item Form */}
      {showAdd && !isClosed && (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleCreate();
          }}
          className="space-y-2.5 rounded-2xl border border-emerald-200 bg-white p-4 shadow-sm"
        >
          <div className="grid grid-cols-3 gap-2">
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Item (e.g. Water Jar)"
              className="col-span-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-900 outline-none focus:border-emerald-500 focus:bg-white"
            />
            <input
              type="number"
              min={0}
              step="any"
              value={unitPrice}
              onChange={(e) => setUnitPrice(e.target.value)}
              placeholder="₹ / tap (opt)"
              className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-bold text-slate-900 outline-none focus:border-emerald-500 focus:bg-white"
            />
          </div>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap gap-1">
              {TALLY_PRESETS.map((p) => (
                <button
                  key={p.title}
                  type="button"
                  onClick={() => {
                    setTitle(p.title);
                    setUnitPrice(String(p.unitPrice));
                  }}
                  className="rounded-lg bg-slate-100 px-2 py-1 text-[10px] font-bold text-slate-600 hover:bg-emerald-50 hover:text-emerald-700"
                >
                  {p.title}
                </button>
              ))}
            </div>
            <button
              type="submit"
              disabled={creating}
              className="inline-flex items-center gap-1 rounded-xl bg-emerald-600 px-3.5 py-2 text-xs font-bold text-white transition hover:bg-emerald-700 disabled:opacity-60"
            >
              {creating && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
              Save Tracker
            </button>
          </div>
        </form>
      )}

      {/* Convert to Bill Inline Drawer */}
      {convertItem && !isClosed && (
        <form
          onSubmit={handleConvertSubmit}
          className="space-y-3 rounded-3xl border-2 border-emerald-400 bg-emerald-50/70 p-4 shadow-md"
        >
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-extrabold text-emerald-950">
              Convert &ldquo;{convertItem.title}&rdquo; ({convertItem.count}×) to Bill
            </h3>
            <button
              type="button"
              onClick={() => setConvertItem(null)}
              className="text-xs font-bold text-slate-500 hover:text-slate-700"
            >
              Cancel
            </button>
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            <div>
              <label className="mb-1 block text-[11px] font-bold text-slate-700">
                Total Bill Amount (₹)
              </label>
              <input
                type="number"
                min={0.01}
                step="any"
                value={convertAmount}
                onChange={(e) => setConvertAmount(e.target.value)}
                placeholder="Enter total ₹"
                className="w-full rounded-xl border border-emerald-200 bg-white px-3 py-2 text-sm font-extrabold text-slate-900 outline-none focus:border-emerald-500"
              />
            </div>

            <div>
              <label className="mb-1 block text-[11px] font-bold text-slate-700">Paid By</label>
              <select
                value={convertPaidBy}
                onChange={(e) => setConvertPaidBy(e.target.value)}
                className="w-full rounded-xl border border-emerald-200 bg-white px-3 py-2 text-xs font-bold text-slate-900 outline-none focus:border-emerald-500"
              >
                {members.map((m) => (
                  <option key={m.userId} value={m.userId}>
                    {m.userId === currentUserId ? `${m.name} (You)` : m.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <p className="mb-1.5 text-[11px] font-bold text-slate-700">Split Equally Between</p>
            <div className="flex flex-wrap gap-1.5">
              {members.map((m) => {
                const selected = convertSplitIds.includes(m.userId);
                return (
                  <button
                    key={m.userId}
                    type="button"
                    onClick={() => toggleSplitMember(m.userId)}
                    className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-xs font-semibold transition ${
                      selected
                        ? 'border-emerald-500 bg-emerald-600 text-white'
                        : 'border-slate-200 bg-white text-slate-600'
                    }`}
                  >
                    {selected && <Check className="h-3 w-3" />}
                    {m.userId === currentUserId ? 'You' : m.name.split(' ')[0]}
                  </button>
                );
              })}
            </div>
          </div>

          <button
            type="submit"
            disabled={converting}
            className="flex w-full items-center justify-center gap-1.5 rounded-xl bg-emerald-600 py-2.5 text-xs font-bold text-white shadow-sm transition hover:bg-emerald-700 disabled:opacity-60"
          >
            {converting ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Receipt className="h-4 w-4" />
            )}
            Create Group Expense & Reset Tally
          </button>
        </form>
      )}

      {/* Tally Cards */}
      {items.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-slate-200 bg-white px-6 py-9 text-center text-sm text-slate-500">
          {isClosed
            ? 'No tally trackers recorded in this closed trip.'
            : 'No daily tally items yet — tap a quick preset above or "+ Add Item".'}
        </div>
      ) : (
        <div className="space-y-3">
          {items.map((item) => (
            <div
              key={item._id}
              className="space-y-3 rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <h3 className="truncate text-sm font-extrabold text-slate-900">{item.title}</h3>
                    {item.unitPrice > 0 && (
                      <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-bold text-slate-600">
                        {formatINR(item.unitPrice)} each
                      </span>
                    )}
                  </div>
                  <p className="mt-0.5 text-xs text-slate-500">
                    {item.unitPrice > 0
                      ? `Estimated: ${formatINR(item.estimatedTotal)}`
                      : 'Count-only tracker (set total when converting)'}
                  </p>
                </div>

                {!isClosed ? (
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      disabled={item.count <= 0 || Boolean(tappingKey)}
                      onClick={() => handleTap(item._id, -1)}
                      className="flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 bg-slate-50 text-slate-700 transition hover:bg-slate-100 disabled:opacity-40"
                      aria-label={`Decrease ${item.title}`}
                    >
                      {tappingKey === `${item._id}--1` ? (
                        <Loader2 className="h-4 w-4 animate-spin" />
                      ) : (
                        <Minus className="h-4 w-4" />
                      )}
                    </button>

                    <span className="min-w-[40px] text-center text-xl font-extrabold text-slate-900">
                      {item.count}
                    </span>

                    <button
                      type="button"
                      disabled={Boolean(tappingKey)}
                      onClick={() => handleTap(item._id, 1)}
                      className="flex h-9 w-11 items-center justify-center rounded-xl bg-emerald-600 text-white shadow-sm transition hover:bg-emerald-700 active:scale-95 disabled:opacity-50"
                      aria-label={`Increment ${item.title}`}
                    >
                      {tappingKey === `${item._id}-1` ? (
                        <Loader2 className="h-4 w-4 animate-spin" />
                      ) : (
                        <Plus className="h-5 w-5 stroke-[2.5]" />
                      )}
                    </button>
                  </div>
                ) : (
                  <span className="inline-flex items-center gap-1 rounded-xl bg-slate-100 px-3 py-1.5 text-sm font-extrabold text-slate-700">
                    <Lock className="h-3.5 w-3.5" />
                    {item.count}
                  </span>
                )}
              </div>

              {/* Per-member contribution pills */}
              {item.memberCounts.length > 0 && (
                <div className="flex flex-wrap gap-1.5">
                  {item.memberCounts.map((mc) => (
                    <span
                      key={mc.userId}
                      className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-800"
                    >
                      {mc.userId === currentUserId ? 'You' : mc.userName.split(' ')[0]}: {mc.netCount}×
                    </span>
                  ))}
                </div>
              )}

              {!isClosed && (
                <div className="flex items-center justify-between border-t border-slate-100 pt-2.5">
                  <button
                    type="button"
                    disabled={deletingId === item._id}
                    onClick={() => handleDelete(item._id)}
                    className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-[11px] font-semibold text-slate-400 transition hover:bg-rose-50 hover:text-rose-600"
                  >
                    {deletingId === item._id ? (
                      <Loader2 className="h-3 w-3 animate-spin" />
                    ) : (
                      <Trash2 className="h-3 w-3" />
                    )}
                    Remove
                  </button>

                  <button
                    type="button"
                    disabled={item.count <= 0}
                    onClick={() => openConvert(item)}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-xs font-bold text-emerald-800 transition hover:bg-emerald-100 disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    <Receipt className="h-3.5 w-3.5" />
                    Convert to Bill
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
