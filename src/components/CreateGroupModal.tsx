'use client';

import React, { useEffect, useState } from 'react';
import { Check, Loader2, Users } from 'lucide-react';
import { Modal } from '@/components/Modal';
import { Avatar } from '@/components/Avatar';
import { api, getErrorMessage } from '@/lib/api';
import type { Group, PastFriend } from '@/types';

interface CreateGroupModalProps {
  open: boolean;
  onClose: () => void;
  onCreated: (group: Group, invitedCount: number) => void;
}

const SUGGESTIONS = ['Goa Trip', 'Flat Expenses', 'Weekend Dinner', 'Office Lunch'];

export function CreateGroupModal({ open, onClose, onCreated }: CreateGroupModalProps) {
  const [title, setTitle] = useState('');
  const [pastFriends, setPastFriends] = useState<PastFriend[]>([]);
  const [selectedFriendIds, setSelectedFriendIds] = useState<string[]>([]);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!open) return;
    let active = true;
    setSelectedFriendIds([]);
    api
      .get<{ friends: PastFriend[] }>('/groups/past-friends')
      .then(({ data }) => {
        if (active) setPastFriends(data.friends || []);
      })
      .catch(() => {
        if (active) setPastFriends([]);
      });
    return () => {
      active = false;
    };
  }, [open]);

  const toggleFriend = (userId: string) => {
    setSelectedFriendIds((prev) =>
      prev.includes(userId) ? prev.filter((id) => id !== userId) : [...prev, userId]
    );
  };

  const handleClose = () => {
    if (submitting) return;
    setError('');
    setTitle('');
    setSelectedFriendIds([]);
    onClose();
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = title.trim();
    if (!trimmed) {
      setError('Please enter a group name.');
      return;
    }

    setSubmitting(true);
    setError('');
    try {
      const { data } = await api.post<{ group: Group }>('/groups', { title: trimmed });
      let invitedCount = 0;

      if (selectedFriendIds.length > 0) {
        try {
          const inviteRes = await api.post<{ invites: unknown[] }>('/invites', {
            groupId: data.group._id,
            userIds: selectedFriendIds,
          });
          invitedCount = inviteRes.data.invites?.length || 0;
        } catch {
          // Group is still created even if invite notification fails
        }
      }

      setTitle('');
      setSelectedFriendIds([]);
      onCreated(data.group, invitedCount);
    } catch (err) {
      setError(getErrorMessage(err, 'Could not create group'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal
      open={open}
      onClose={handleClose}
      title="Create a new group"
      subtitle="Share the invite code or send invites to friends from past groups."
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {error && (
          <div className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-sm text-rose-700">
            {error}
          </div>
        )}

        <div>
          <label htmlFor="group-title" className="mb-1.5 block text-sm font-semibold text-slate-700">
            Group Title
          </label>
          <div className="relative">
            <Users className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              id="group-title"
              type="text"
              autoFocus
              maxLength={100}
              value={title}
              onChange={(e) => {
                setTitle(e.target.value);
                if (error) setError('');
              }}
              placeholder="e.g., Goa Road Trip"
              className="w-full rounded-xl border border-slate-200 bg-slate-50 py-3 pl-10 pr-4 text-sm text-slate-900 outline-none transition focus:border-emerald-500 focus:bg-white focus:ring-4 focus:ring-emerald-500/10"
            />
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          {SUGGESTIONS.map((item) => (
            <button
              key={item}
              type="button"
              onClick={() => setTitle(item)}
              className="rounded-full border border-emerald-200 bg-emerald-50/70 px-3 py-1 text-xs font-medium text-emerald-800 transition hover:bg-emerald-100"
            >
              {item}
            </button>
          ))}
        </div>

        {/* Optional Past Friends Invite Selector */}
        {pastFriends.length > 0 && (
          <div className="border-t border-slate-100 pt-3">
            <div className="mb-2 flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
                Invite Past Friends ({selectedFriendIds.length} selected)
              </span>
              <span className="text-[11px] text-slate-400">They must accept to join</span>
            </div>

            <div className="max-h-40 space-y-1.5 overflow-y-auto pr-1">
              {pastFriends.map((friend) => {
                const checked = selectedFriendIds.includes(friend.userId);
                return (
                  <label
                    key={friend.userId}
                    className={`flex cursor-pointer items-center gap-2.5 rounded-xl border px-3 py-2 transition ${
                      checked
                        ? 'border-emerald-300 bg-emerald-50/70'
                        : 'border-slate-200 bg-white hover:bg-slate-50'
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => toggleFriend(friend.userId)}
                      className="sr-only"
                    />
                    <span
                      className={`flex h-4 w-4 shrink-0 items-center justify-center rounded border transition ${
                        checked
                          ? 'border-emerald-600 bg-emerald-600 text-white'
                          : 'border-slate-300 bg-white'
                      }`}
                    >
                      {checked && <Check className="h-3 w-3 stroke-[3]" />}
                    </span>
                    <Avatar name={friend.name} seed={friend.userId} size="xs" />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-xs font-bold text-slate-800">{friend.name}</p>
                      <p className="text-[10px] text-slate-400">
                        {friend.sharedGroupCount} shared{' '}
                        {friend.sharedGroupCount === 1 ? 'group' : 'groups'}
                      </p>
                    </div>
                  </label>
                );
              })}
            </div>
          </div>
        )}

        <button
          type="submit"
          disabled={submitting}
          className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 py-3 text-sm font-semibold text-white shadow-sm shadow-emerald-600/20 transition hover:from-emerald-700 hover:to-teal-700 disabled:opacity-60"
        >
          {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
          {submitting
            ? 'Creating...'
            : selectedFriendIds.length > 0
              ? `Create Group & Invite (${selectedFriendIds.length})`
              : 'Create Group'}
        </button>
      </form>
    </Modal>
  );
}
