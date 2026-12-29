'use client';

import React, { useEffect, useState } from 'react';
import { Check, IndianRupee, Loader2, ReceiptText } from 'lucide-react';
import { Modal } from '@/components/Modal';
import { Avatar } from '@/components/Avatar';
import { api, getErrorMessage } from '@/lib/api';
import { formatINR } from '@/lib/format';
import type { Expense, GroupMember } from '@/types';

interface AddExpenseModalProps {
  open: boolean;
  onClose: () => void;
  groupId: string;
  members: GroupMember[];
  currentUserId: string;
  onAdded: (expense: Expense) => void;
}

const QUICK_TITLES = ['Dinner', 'Cab', 'Groceries', 'Hotel', 'Tickets'];

export function AddExpenseModal({
  open,
  onClose,
  groupId,
  members,
  currentUserId,
  onAdded,
}: AddExpenseModalProps) {
  const [title, setTitle] = useState('');
  const [amount, setAmount] = useState('');
  const [paidBy, setPaidBy] = useState(currentUserId);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (open) {
      setTitle('');
      setAmount('');
      const hasCurrent = members.some((m) => m.userId === currentUserId);
      setPaidBy(hasCurrent ? currentUserId : members[0]?.userId || '');
      setSelectedIds(members.map((m) => m.userId));
      setError('');
    }
  }, [open, members, currentUserId]);

  const allSelected = members.length > 0 && selectedIds.length === members.length;

  const toggleMember = (userId: string) => {
    setSelectedIds((prev) =>
      prev.includes(userId) ? prev.filter((id) => id !== userId) : [...prev, userId]
    );
    if (error) setError('');
  };

  const toggleSelectAll = () => {
    if (allSelected) {
      setSelectedIds([]);
    } else {
      setSelectedIds(members.map((m) => m.userId));
    }
    if (error) setError('');
  };

  const numericAmount = Number(amount);
  const perPerson =
    Number.isFinite(numericAmount) && numericAmount > 0 && selectedIds.length > 0
      ? numericAmount / selectedIds.length
      : 0;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedTitle = title.trim();
    if (!trimmedTitle) {
      setError('Please enter what this expense was for.');
      return;
    }
    if (!Number.isFinite(numericAmount) || numericAmount <= 0) {
      setError('Please enter a valid amount greater than 0.');
      return;
    }
    if (!paidBy) {
      setError('Please select who paid.');
      return;
    }
    if (selectedIds.length === 0) {
      setError('Select at least one member to split between.');
      return;
    }

    setSubmitting(true);
    setError('');
    try {
      const { data } = await api.post<{ expense: Expense }>(`/groups/${groupId}/expenses`, {
        title: trimmedTitle,
        amount: Math.round(numericAmount * 100) / 100,
        paidBy,
        splitBetween: selectedIds,
      });
      onAdded(data.expense);
      onClose();
    } catch (err) {
      setError(getErrorMessage(err, 'Could not add expense'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal
      open={open}
      onClose={submitting ? () => {} : onClose}
      title="Add Expense"
      subtitle="Split equally across selected group members."
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {error && (
          <div className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-sm text-rose-700">
            {error}
          </div>
        )}

        <div>
          <label htmlFor="expense-title" className="mb-1.5 block text-sm font-semibold text-slate-700">
            Description
          </label>
          <div className="relative">
            <ReceiptText className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              id="expense-title"
              type="text"
              autoFocus
              maxLength={120}
              value={title}
              onChange={(e) => {
                setTitle(e.target.value);
                if (error) setError('');
              }}
              placeholder="e.g., Beachside dinner"
              className="w-full rounded-xl border border-slate-200 bg-slate-50 py-3 pl-10 pr-4 text-sm text-slate-900 outline-none transition focus:border-emerald-500 focus:bg-white focus:ring-4 focus:ring-emerald-500/10"
            />
          </div>
          <div className="mt-2 flex flex-wrap gap-1.5">
            {QUICK_TITLES.map((chip) => (
              <button
                key={chip}
                type="button"
                onClick={() => setTitle(chip)}
                className="rounded-full border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-medium text-slate-600 transition hover:border-emerald-300 hover:bg-emerald-50 hover:text-emerald-800"
              >
                {chip}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div>
            <label htmlFor="expense-amount" className="mb-1.5 block text-sm font-semibold text-slate-700">
              Amount (INR)
            </label>
            <div className="relative">
              <IndianRupee className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                id="expense-amount"
                type="number"
                inputMode="decimal"
                step="0.01"
                min="0.01"
                value={amount}
                onChange={(e) => {
                  setAmount(e.target.value);
                  if (error) setError('');
                }}
                placeholder="0.00"
                className="w-full rounded-xl border border-slate-200 bg-slate-50 py-3 pl-10 pr-4 text-sm font-semibold text-slate-900 outline-none transition focus:border-emerald-500 focus:bg-white focus:ring-4 focus:ring-emerald-500/10"
              />
            </div>
          </div>

          <div>
            <label htmlFor="expense-payer" className="mb-1.5 block text-sm font-semibold text-slate-700">
              Paid By
            </label>
            <select
              id="expense-payer"
              value={paidBy}
              onChange={(e) => setPaidBy(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-3 text-sm font-medium text-slate-900 outline-none transition focus:border-emerald-500 focus:bg-white focus:ring-4 focus:ring-emerald-500/10"
            >
              {members.map((member) => (
                <option key={member.userId} value={member.userId}>
                  {member.userId === currentUserId ? `${member.name} (You)` : member.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div>
          <div className="mb-2 flex items-center justify-between">
            <span className="text-sm font-semibold text-slate-700">
              Split Between ({selectedIds.length}/{members.length})
            </span>
            <button
              type="button"
              onClick={toggleSelectAll}
              className="text-xs font-semibold text-emerald-700 transition hover:text-emerald-800"
            >
              {allSelected ? 'Clear all' : 'Select all'}
            </button>
          </div>

          <div className="max-h-52 space-y-2 overflow-y-auto pr-1">
            {members.map((member) => {
              const checked = selectedIds.includes(member.userId);
              return (
                <label
                  key={member.userId}
                  className={`flex cursor-pointer items-center gap-3 rounded-xl border px-3 py-2.5 transition ${
                    checked
                      ? 'border-emerald-300 bg-emerald-50/70'
                      : 'border-slate-200 bg-white hover:bg-slate-50'
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() => toggleMember(member.userId)}
                    className="sr-only"
                  />
                  <span
                    className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-md border transition ${
                      checked
                        ? 'border-emerald-600 bg-emerald-600 text-white'
                        : 'border-slate-300 bg-white'
                    }`}
                  >
                    {checked && <Check className="h-3.5 w-3.5 stroke-[3]" />}
                  </span>
                  <Avatar name={member.name} seed={member.userId} size="sm" />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium text-slate-900">
                      {member.name}
                      {member.userId === currentUserId && (
                        <span className="ml-1.5 text-xs font-normal text-slate-500">(You)</span>
                      )}
                    </p>
                  </div>
                  {checked && perPerson > 0 && (
                    <span className="shrink-0 text-xs font-semibold text-emerald-700">
                      {formatINR(perPerson)}
                    </span>
                  )}
                </label>
              );
            })}
          </div>

          {perPerson > 0 && (
            <div className="mt-3 rounded-xl bg-teal-50 px-3.5 py-2 text-center text-xs font-medium text-teal-800">
              Equal split: <span className="font-bold">{formatINR(perPerson)}</span> per person across{' '}
              {selectedIds.length} {selectedIds.length === 1 ? 'member' : 'members'}
            </div>
          )}
        </div>

        <button
          type="submit"
          disabled={submitting}
          className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 py-3.5 text-sm font-semibold text-white shadow-sm shadow-emerald-600/20 transition hover:from-emerald-700 hover:to-teal-700 disabled:opacity-60"
        >
          {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
          {submitting ? 'Saving expense...' : 'Save Expense'}
        </button>
      </form>
    </Modal>
  );
}
