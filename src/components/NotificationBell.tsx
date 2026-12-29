'use client';

import React, { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Bell, Check, CheckCheck, Loader2, X } from 'lucide-react';
import { useRealtime } from '@/components/RealtimeProvider';
import { PushToggleButton } from '@/components/PushToggleButton';
import { formatRelativeDate } from '@/lib/format';
import type { AppNotification } from '@/types';

export function NotificationBell() {
  const router = useRouter();
  const {
    notifications,
    unreadCount,
    loadingNotifications,
    pendingInvites,
    connected,
    markRead,
    markAllRead,
    respondToInvite,
  } = useRealtime();

  const [open, setOpen] = useState(false);
  const [busyInviteId, setBusyInviteId] = useState<string | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);

  const pendingInviteIds = new Set(pendingInvites.map((inv) => inv._id));

  useEffect(() => {
    if (!open) return;
    const handleOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', handleOutside);
    window.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      window.removeEventListener('keydown', handleEscape);
    };
  }, [open]);

  const handleOpenItem = async (item: AppNotification) => {
    // For actionable pending invites, let the user use Accept/Decline buttons
    if (item.type === 'GROUP_INVITE' && item.inviteId && pendingInviteIds.has(item.inviteId)) {
      return;
    }
    setOpen(false);
    if (!item.isRead) {
      await markRead(item._id);
    }
    router.push(item.url || `/group/${item.groupId}`);
  };

  const handleInviteAction = async (inviteId: string, action: 'accept' | 'decline') => {
    setBusyInviteId(inviteId);
    const res = await respondToInvite(inviteId, action);
    setBusyInviteId(null);
    if (res.ok && action === 'accept' && res.groupId) {
      setOpen(false);
      router.push(`/group/${res.groupId}`);
    }
  };

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-label={`Notifications${unreadCount > 0 ? ` (${unreadCount} unread)` : ''}`}
        aria-expanded={open}
        className="relative flex h-9 w-9 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-700 transition hover:border-emerald-300 hover:bg-emerald-50/50 hover:text-emerald-800"
      >
        <Bell className="h-4 w-4" />
        {unreadCount > 0 && (
          <span className="absolute -right-1 -top-1 flex min-w-[18px] items-center justify-center rounded-full bg-rose-600 px-1 py-0.5 text-[10px] font-extrabold leading-none text-white ring-2 ring-white">
            {unreadCount > 9 ? '9+' : unreadCount}
          </span>
        )}
      </button>

      {open && (
        <div className="fixed inset-x-3 top-16 z-50 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl sm:absolute sm:inset-x-auto sm:right-0 sm:top-11 sm:w-80 animate-fade-in">
          <div className="flex items-center justify-between border-b border-slate-100 px-4 py-3">
            <div className="flex items-center gap-2">
              <h2 className="text-sm font-bold text-slate-900">Notifications</h2>
              <span
                className={`h-2 w-2 rounded-full ${connected ? 'bg-emerald-500' : 'bg-slate-300'}`}
                title={connected ? 'Live updates connected' : 'Reconnecting...'}
              />
            </div>

            {unreadCount > 0 && (
              <button
                type="button"
                onClick={markAllRead}
                className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-700 hover:text-emerald-800"
              >
                <CheckCheck className="h-3.5 w-3.5" />
                Mark all read
              </button>
            )}
          </div>

          <div className="border-b border-slate-100 bg-slate-50/70 p-2.5">
            <PushToggleButton />
          </div>

          <div className="max-h-80 overflow-y-auto divide-y divide-slate-100">
            {loadingNotifications && notifications.length === 0 ? (
              <div className="flex items-center justify-center py-8">
                <Loader2 className="h-5 w-5 animate-spin text-emerald-600" />
              </div>
            ) : notifications.length === 0 ? (
              <div className="px-4 py-8 text-center text-xs text-slate-500">
                No notifications yet. You&apos;ll see live alerts here whenever someone adds an
                expense, sends an invite, or updates a settlement.
              </div>
            ) : (
              notifications.map((item) => {
                const isActionableInvite =
                  item.type === 'GROUP_INVITE' &&
                  Boolean(item.inviteId) &&
                  pendingInviteIds.has(item.inviteId!);
                const isBusy = busyInviteId === item.inviteId;

                return (
                  <div
                    key={item._id}
                    onClick={() => handleOpenItem(item)}
                    className={`flex w-full items-start gap-2.5 px-4 py-3 text-left transition ${
                      isActionableInvite ? '' : 'cursor-pointer hover:bg-emerald-50/50'
                    } ${item.isRead ? 'bg-white' : 'bg-emerald-50/40'}`}
                  >
                    <span
                      className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${
                        item.isRead ? 'bg-transparent' : 'bg-emerald-600'
                      }`}
                    />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-xs font-bold text-slate-900">{item.title}</p>
                      <p className="mt-0.5 text-xs leading-snug text-slate-600">{item.body}</p>

                      {isActionableInvite && item.inviteId && (
                        <div className="mt-2 flex gap-2">
                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={(e) => {
                              e.stopPropagation();
                              handleInviteAction(item.inviteId!, 'accept');
                            }}
                            className="inline-flex flex-1 items-center justify-center gap-1 rounded-lg bg-emerald-600 px-2.5 py-1.5 text-[11px] font-bold text-white transition hover:bg-emerald-700 disabled:opacity-60"
                          >
                            {isBusy ? (
                              <Loader2 className="h-3 w-3 animate-spin" />
                            ) : (
                              <Check className="h-3 w-3 stroke-[2.5]" />
                            )}
                            Accept
                          </button>
                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={(e) => {
                              e.stopPropagation();
                              handleInviteAction(item.inviteId!, 'decline');
                            }}
                            className="inline-flex flex-1 items-center justify-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-[11px] font-bold text-slate-600 transition hover:bg-rose-50 hover:border-rose-200 hover:text-rose-700 disabled:opacity-60"
                          >
                            <X className="h-3 w-3 stroke-[2.5]" />
                            Decline
                          </button>
                        </div>
                      )}

                      <p className="mt-1 text-[10px] font-medium text-slate-400">
                        {formatRelativeDate(item.createdAt)}
                      </p>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      )}
    </div>
  );
}
