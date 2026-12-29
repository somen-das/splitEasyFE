'use client';

import React, { useEffect, useState } from 'react';
import { Check, Clock, Loader2, Send, UserPlus } from 'lucide-react';
import { Modal } from '@/components/Modal';
import { Avatar } from '@/components/Avatar';
import { api, getErrorMessage } from '@/lib/api';
import type { GroupInvite, GroupMember, PastFriend } from '@/types';

interface InviteFriendsModalProps {
  open: boolean;
  onClose: () => void;
  groupId: string;
  groupTitle: string;
  existingMembers: GroupMember[];
  onSent: (count: number) => void;
}

export function InviteFriendsModal({
  open,
  onClose,
  groupId,
  groupTitle,
  existingMembers,
  onSent,
}: InviteFriendsModalProps) {
  const [friends, setFriends] = useState<PastFriend[]>([]);
  const [pendingIds, setPendingIds] = useState<Set<string>>(new Set());
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!open) return;
    let active = true;
    setLoading(true);
    setError('');
    setSelectedIds([]);

    Promise.all([
      api.get<{ friends: PastFriend[] }>('/groups/past-friends'),
      api.get<{ invites: GroupInvite[] }>(`/invites/group/${groupId}`),
    ])
      .then(([friendsRes, pendingRes]) => {
        if (!active) return;
        const memberSet = new Set(existingMembers.map((m) => m.userId));
        const candidates = (friendsRes.data.friends || []).filter(
          (f) => !memberSet.has(f.userId)
        );
        setFriends(candidates);
        setPendingIds(new Set((pendingRes.data.invites || []).map((i) => i.invitedUserId)));
      })
      .catch((err) => {
        if (active) setError(getErrorMessage(err, 'Could not load past friends'));
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [open, groupId, existingMembers]);

  const toggleFriend = (userId: string) => {
    if (pendingIds.has(userId)) return;
    setSelectedIds((prev) =>
      prev.includes(userId) ? prev.filter((id) => id !== userId) : [...prev, userId]
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (selectedIds.length === 0) {
      setError('Select at least one friend to invite.');
      return;
    }

    setSending(true);
    setError('');
    try {
      const { data } = await api.post<{ invites: GroupInvite[] }>('/invites', {
        groupId,
        userIds: selectedIds,
      });
      onSent(data.invites?.length || 0);
      onClose();
    } catch (err) {
      setError(getErrorMessage(err, 'Could not send invites'));
    } finally {
      setSending(false);
    }
  };

  return (
    <Modal
      open={open}
      onClose={sending ? () => {} : onClose}
      title="Invite Past Friends"
      subtitle={`Send a group invite for "${groupTitle}". They join only after accepting.`}
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {error && (
          <div className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-sm text-rose-700">
            {error}
          </div>
        )}

        {loading ? (
          <div className="flex items-center justify-center py-8">
            <Loader2 className="h-6 w-6 animate-spin text-emerald-600" />
          </div>
        ) : friends.length === 0 ? (
          <div className="flex flex-col items-center rounded-2xl border border-dashed border-slate-200 bg-slate-50 px-5 py-8 text-center">
            <UserPlus className="h-8 w-8 text-slate-400" />
            <p className="mt-2 text-sm font-bold text-slate-700">No other past friends found</p>
            <p className="mt-1 text-xs text-slate-500">
              All friends from your previous groups are already in this group. Share the invite link
              to add someone new!
            </p>
          </div>
        ) : (
          <div className="max-h-60 space-y-2 overflow-y-auto pr-1">
            {friends.map((friend) => {
              const isPending = pendingIds.has(friend.userId);
              const checked = selectedIds.includes(friend.userId);

              return (
                <label
                  key={friend.userId}
                  className={`flex items-center gap-3 rounded-xl border px-3 py-2.5 transition ${
                    isPending
                      ? 'cursor-not-allowed border-slate-200 bg-slate-50 opacity-75'
                      : checked
                        ? 'cursor-pointer border-emerald-300 bg-emerald-50/70'
                        : 'cursor-pointer border-slate-200 bg-white hover:bg-slate-50'
                  }`}
                >
                  <input
                    type="checkbox"
                    disabled={isPending}
                    checked={checked}
                    onChange={() => toggleFriend(friend.userId)}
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
                  <Avatar name={friend.name} seed={friend.userId} size="sm" />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-bold text-slate-900">{friend.name}</p>
                    <p className="text-[11px] text-slate-500">
                      {friend.sharedGroupCount} shared{' '}
                      {friend.sharedGroupCount === 1 ? 'group' : 'groups'}
                    </p>
                  </div>
                  {isPending && (
                    <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-bold text-amber-800">
                      <Clock className="h-3 w-3" />
                      Pending
                    </span>
                  )}
                </label>
              );
            })}
          </div>
        )}

        {friends.length > 0 && (
          <button
            type="submit"
            disabled={sending || selectedIds.length === 0}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 py-3 text-sm font-bold text-white shadow-sm transition hover:from-emerald-700 hover:to-teal-700 disabled:opacity-50"
          >
            {sending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
            {sending
              ? 'Sending invites...'
              : `Send Invite${selectedIds.length === 1 ? '' : 's'} (${selectedIds.length})`}
          </button>
        )}
      </form>
    </Modal>
  );
}
