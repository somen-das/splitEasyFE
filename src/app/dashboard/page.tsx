'use client';

import React, { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  Award,
  ChevronRight,
  Flame,
  History,
  KeyRound,
  Loader2,
  Lock,
  PiggyBank,
  Plus,
  Receipt,
  Smartphone,
  Sparkles,
  UserPlus,
  Users,
  Wallet,
  X,
} from 'lucide-react';
import { AppShell } from '@/components/AppShell';
import { Avatar } from '@/components/Avatar';
import { BrandLogo } from '@/components/BrandLogo';
import { CreateGroupModal } from '@/components/CreateGroupModal';
import { JoinGroupModal } from '@/components/JoinGroupModal';
import { NotificationBell } from '@/components/NotificationBell';
import { ProfileModal } from '@/components/ProfileModal';
import { useAuth } from '@/components/AuthContext';
import { useRealtime } from '@/components/RealtimeProvider';
import { useToast } from '@/components/Toast';
import { api, getErrorMessage } from '@/lib/api';
import { extractInviteCode, formatINR } from '@/lib/format';
import type { DailyHubResponse, Group, SavingsChallenge } from '@/types';

function formatClosedDate(iso?: string | null): string {
  if (!iso) return 'Closed';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return 'Closed';
  return `Closed ${d.toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  })}`;
}

export default function DashboardPage() {
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();
  const { pendingInvites, respondToInvite, subscribeGroupUpdates } = useRealtime();
  const { showToast } = useToast();
  const [busyInviteId, setBusyInviteId] = useState<string | null>(null);

  const [groups, setGroups] = useState<Group[]>([]);
  const [savings, setSavings] = useState<SavingsChallenge | null>(null);
  const [dailyHub, setDailyHub] = useState<DailyHubResponse | null>(null);
  const [fetching, setFetching] = useState(true);
  const [error, setError] = useState('');

  const [showCreate, setShowCreate] = useState(false);
  const [showJoin, setShowJoin] = useState(false);
  const [showProfile, setShowProfile] = useState(false);

  const [quickCode, setQuickCode] = useState('');
  const [joiningQuick, setJoiningQuick] = useState(false);

  const loadGroups = useCallback(async () => {
    setError('');
    try {
      const [groupsRes, savingsRes, dailyRes] = await Promise.all([
        api.get<{ groups: Group[] }>('/groups'),
        api.get<{ challenge: SavingsChallenge }>('/savings').catch(() => null),
        api.get<DailyHubResponse>('/daily').catch(() => null),
      ]);
      setGroups(groupsRes.data.groups || []);
      if (savingsRes?.data?.challenge) setSavings(savingsRes.data.challenge);
      if (dailyRes?.data) setDailyHub(dailyRes.data);
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to load groups'));
    } finally {
      setFetching(false);
    }
  }, []);
// console.log(user?.email === 'nssomen@gmail.com', 'usertest')
  useEffect(() => {
    if (authLoading) return;
    if (!user) {
      router.replace('/login');
      return;
    }
    loadGroups();
  }, [authLoading, user, router, loadGroups]);

  // Live refresh group cards when any member updates an expense, settlement, or trip status
  useEffect(() => {
    if (!user) return undefined;
    return subscribeGroupUpdates(() => {
      loadGroups();
    });
  }, [user, subscribeGroupUpdates, loadGroups]);

  const handleQuickJoin = async (e: React.FormEvent) => {
    e.preventDefault();
    const code = extractInviteCode(quickCode);
    if (!code) {
      showToast('Enter an invite code first', 'error');
      return;
    }
    setJoiningQuick(true);
    try {
      const { data } = await api.post<{ group: Group; alreadyMember: boolean }>(
        `/groups/join/${encodeURIComponent(code)}`
      );
      setQuickCode('');
      showToast(
        data.alreadyMember ? `Opened ${data.group.title}` : `Joined ${data.group.title}!`
      );
      router.push(`/group/${data.group._id}`);
    } catch (err) {
      showToast(getErrorMessage(err, 'Invalid invite code'), 'error');
    } finally {
      setJoiningQuick(false);
    }
  };

  if (authLoading || (!user && fetching)) {
    return (
      <AppShell>
        <div className="flex flex-1 items-center justify-center">
          <Loader2 className="h-7 w-7 animate-spin text-emerald-600" />
        </div>
      </AppShell>
    );
  }

  if (!user) return null;

  const activeGroups = groups.filter((g) => g.status !== 'closed');
  const closedGroups = groups
    .filter((g) => g.status === 'closed')
    .sort((a, b) => {
      const tA = a.closedAt ? new Date(a.closedAt).getTime() : 0;
      const tB = b.closedAt ? new Date(b.closedAt).getTime() : 0;
      return tB - tA;
    });
  const totalAcrossGroups = groups.reduce((acc, g) => acc + (g.totalSpent || 0), 0);

  return (
    <AppShell>
      {/* Sticky Top Header */}
      <header className="sticky top-0 z-30 border-b border-emerald-100 bg-white/90 px-4 py-3 backdrop-blur-md safe-pt">
        <div className="flex items-center justify-between gap-3">
          <Link
            href="/"
            className="flex items-center gap-2.5 rounded-xl transition hover:opacity-80"
            aria-label="Go to SplitEasy home page"
          >
            <BrandLogo size={34} />
            <div>
              <h1 className="text-base font-extrabold leading-tight tracking-tight text-slate-900">
                SplitEasy
              </h1>
              <p className="text-[11px] font-medium text-slate-500">Hi, {user.name.split(' ')[0]}</p>
            </div>
          </Link>

          <div className="flex items-center gap-2">
            <NotificationBell />
            <button
              type="button"
              onClick={() => setShowProfile(true)}
              className="relative flex items-center gap-2 rounded-full border border-slate-200 bg-white py-1 pl-1 pr-3 text-left transition hover:border-emerald-300 hover:bg-emerald-50/40"
              aria-label="Open profile settings"
            >
              <Avatar name={user.name} seed={user._id} size="sm" />
              <span className="hidden text-xs font-semibold text-slate-700 sm:inline">Profile</span>
              {!user.upiId && (
                <span
                  className="h-2 w-2 rounded-full bg-amber-500 ring-2 ring-white"
                  title="Add your UPI ID"
                />
              )}
            </button>
          </div>
        </div>

        {/* Switcher between Trips & Daily Hub */}
        <div className="mt-2.5 grid grid-cols-2 rounded-2xl bg-slate-100 p-1">
          <span className="flex items-center justify-center gap-1.5 rounded-xl bg-white py-2 text-xs font-bold text-emerald-700 shadow-sm">
            <Users className="h-3.5 w-3.5" />
            Groups &amp; Trips
          </span>
          <Link
            href="/daily"
            className="flex items-center justify-center gap-1.5 rounded-xl py-2 text-xs font-bold text-slate-600 transition hover:text-emerald-700"
          >
            <Flame className="h-3.5 w-3.5 text-amber-500" />
            Daily Hub
            {dailyHub && (
              <span className="rounded-full bg-amber-100 px-1.5 py-0.5 text-[10px] font-extrabold text-amber-800">
                {dailyHub.streak.currentStreak}d
              </span>
            )}
          </Link>
        </div>
      </header>

      <main className="flex-1 space-y-5 px-4 pb-24 pt-4">
        {/* Today's Habit Hub Quick Strip */}
        <Link
          href="/daily"
          className="block rounded-3xl border border-amber-200/80 bg-gradient-to-br from-amber-50 via-white to-emerald-50 p-4 shadow-sm transition hover:border-emerald-300 hover:shadow-md"
        >
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-amber-500 text-white shadow-sm">
                <Flame className="h-4 w-4" />
              </span>
              <div>
                <p className="text-xs font-extrabold text-slate-900">
                  Today&apos;s Habit Hub
                  {dailyHub && !dailyHub.streak.checkedInToday && (
                    <span className="ml-2 rounded-full bg-rose-100 px-2 py-0.5 text-[10px] font-bold text-rose-700">
                      Check-in due
                    </span>
                  )}
                </p>
                <p className="text-[11px] text-slate-500">
                  Safe-to-Spend · Goal Jars · Poll · Karma
                </p>
              </div>
            </div>
            <ChevronRight className="h-4 w-4 shrink-0 text-slate-400" />
          </div>

          {dailyHub && (
            <div className="mt-3 grid grid-cols-3 gap-2">
              <div className="rounded-2xl bg-white/90 px-2.5 py-2 ring-1 ring-slate-200/70">
                <p className="flex items-center gap-1 text-[10px] font-bold text-slate-400">
                  <Wallet className="h-3 w-3 text-emerald-600" />
                  Safe Today
                </p>
                <p className="mt-0.5 truncate text-xs font-extrabold text-slate-900">
                  {dailyHub.pocket.monthlyBudget > 0
                    ? formatINR(dailyHub.pocket.remainingToday)
                    : 'Set budget'}
                </p>
              </div>

              <div className="rounded-2xl bg-white/90 px-2.5 py-2 ring-1 ring-slate-200/70">
                <p className="flex items-center gap-1 text-[10px] font-bold text-slate-400">
                  <Sparkles className="h-3 w-3 text-violet-600" />
                  Mystery
                </p>
                <p className="mt-0.5 truncate text-xs font-extrabold text-slate-900">
                  {dailyHub.dailyMystery.claimed
                    ? 'Claimed'
                    : `Win ${formatINR(dailyHub.dailyMystery.amount)}`}
                </p>
              </div>

              <div className="rounded-2xl bg-white/90 px-2.5 py-2 ring-1 ring-slate-200/70">
                <p className="flex items-center gap-1 text-[10px] font-bold text-slate-400">
                  <Award className="h-3 w-3 text-amber-600" />
                  Karma
                </p>
                <p className="mt-0.5 truncate text-xs font-extrabold text-slate-900">
                  {dailyHub.karma.score}/100
                </p>
              </div>
            </div>
          )}
        </Link>
        {/* UPI Reminder Banner */}
        {!user.upiId && (
          <button
            type="button"
            onClick={() => setShowProfile(true)}
            className="flex w-full items-center gap-3 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-left transition hover:bg-amber-100/70"
          >
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-amber-100 text-amber-700">
              <Smartphone className="h-4 w-4" />
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-xs font-bold text-amber-900">Add your UPI ID</p>
              <p className="truncate text-[11px] text-amber-800/80">
                Let friends pay you directly from Settle Up links.
              </p>
            </div>
            <ChevronRight className="h-4 w-4 shrink-0 text-amber-600" />
          </button>
        )}

        {/* Overview & Primary Actions Card */}
        <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-emerald-600 via-emerald-600 to-teal-700 p-5 text-white shadow-lg shadow-emerald-900/15">
          <div className="pointer-events-none absolute -right-10 -top-10 h-36 w-36 rounded-full bg-white/10 blur-2xl" />
          <div className="pointer-events-none absolute -bottom-12 left-6 h-32 w-32 rounded-full bg-teal-300/20 blur-2xl" />

          <div className="relative flex items-start justify-between">
            <div>
              <p className="text-xs font-medium uppercase tracking-wider text-emerald-100">
                Total Group Spend
              </p>
              <p className="mt-1 text-3xl font-extrabold tracking-tight">
                {formatINR(totalAcrossGroups)}
              </p>
            </div>
            <div className="flex flex-col items-end gap-1">
              <span className="rounded-full bg-white/15 px-3 py-1 text-xs font-semibold backdrop-blur">
                {activeGroups.length} active
              </span>
              {closedGroups.length > 0 && (
                <span className="rounded-full bg-black/15 px-2.5 py-0.5 text-[10px] font-medium text-emerald-50">
                  {closedGroups.length} in history
                </span>
              )}
            </div>
          </div>

          <div className="relative mt-5 grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={() => setShowCreate(true)}
              className="flex items-center justify-center gap-1.5 rounded-xl bg-white py-2.5 text-sm font-bold text-emerald-800 shadow-sm transition hover:bg-emerald-50"
            >
              <Plus className="h-4 w-4 stroke-[2.5]" />
              Create Group
            </button>
            <button
              type="button"
              onClick={() => setShowJoin(true)}
              className="flex items-center justify-center gap-1.5 rounded-xl border border-white/30 bg-white/15 py-2.5 text-sm font-semibold text-white backdrop-blur transition hover:bg-white/25"
            >
              <KeyRound className="h-4 w-4" />
              Join Group
            </button>
          </div>
        </section>

        {/* Quick Join Bar */}
        <form onSubmit={handleQuickJoin} className="flex gap-2">
          <div className="relative flex-1">
            <KeyRound className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={quickCode}
              onChange={(e) => setQuickCode(e.target.value)}
              placeholder="Have an invite code?"
              className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-10 pr-3 text-sm uppercase tracking-wider text-slate-900 shadow-sm outline-none transition placeholder:normal-case placeholder:tracking-normal focus:border-emerald-500 focus:ring-4 focus:ring-emerald-500/10"
            />
          </div>
          <button
            type="submit"
            disabled={joiningQuick || !quickCode.trim()}
            className="shrink-0 rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-slate-800 disabled:opacity-40"
          >
            {joiningQuick ? <Loader2 className="h-4 w-4 animate-spin" /> : 'Join'}
          </button>
        </form>

        {/* Personal 365-Day Savings Tracker Card (shown only when backend grants access) */}
        {savings && (
        <Link
          href="/calculators/365-day-savings-challenge"
          className="flex items-center gap-3.5 rounded-2xl border border-emerald-200/80 bg-white p-4 shadow-sm transition hover:border-emerald-300 hover:shadow-md"
        >
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-700">
            <PiggyBank className="h-5 w-5" />
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex items-center justify-between gap-2">
              <p className="truncate text-sm font-bold text-slate-900">
                {savings.goalName || 'My 365-Day Savings Tracker'}
              </p>
              <span className="shrink-0 text-xs font-extrabold text-emerald-700">
                {formatINR(savings.savedSoFar || 0)}
              </span>
            </div>
            <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-emerald-100">
              <div
                className="h-full rounded-full bg-gradient-to-r from-emerald-500 to-teal-500 transition-all"
                style={{
                  width: `${
                    savings.totalGoal > 0
                      ? Math.min(100, (savings.savedSoFar / savings.totalGoal) * 100)
                      : 0
                  }%`,
                }}
              />
            </div>
            <p className="mt-1 text-[11px] text-slate-500">
              {`${savings.daysCompleted}/365 days · ${savings.currentStreak}d streak · Goal ${formatINR(savings.totalGoal)}`}
            </p>
          </div>
          <ChevronRight className="h-4 w-4 shrink-0 text-slate-300" />
        </Link>
        )}
        {error && (
          <div className="rounded-2xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700">
            <p>{error}</p>
            <button
              type="button"
              onClick={loadGroups}
              className="mt-2 text-xs font-bold underline"
            >
              Try again
            </button>
          </div>
        )}

        {/* Pending Group Invites (hidden when none) */}
        {pendingInvites.length > 0 && (
          <section className="space-y-2.5">
            <div className="flex items-center justify-between px-0.5">
              <h2 className="inline-flex items-center gap-1.5 text-sm font-bold uppercase tracking-wider text-emerald-800">
                <UserPlus className="h-4 w-4" />
                Pending Invites ({pendingInvites.length})
              </h2>
            </div>
            <div className="space-y-2.5">
              {pendingInvites.map((invite) => {
                const isBusy = busyInviteId === invite._id;
                return (
                  <div
                    key={invite._id}
                    className="flex items-center justify-between gap-3 rounded-2xl border border-emerald-200 bg-emerald-50/70 p-4 shadow-sm"
                  >
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-bold text-slate-900">
                        {invite.groupTitle}
                      </p>
                      <p className="mt-0.5 truncate text-xs text-slate-600">
                        Invited by <span className="font-semibold">{invite.invitedByName}</span>
                      </p>
                    </div>
                    <div className="flex shrink-0 items-center gap-1.5">
                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={async () => {
                          setBusyInviteId(invite._id);
                          const res = await respondToInvite(invite._id, 'accept');
                          setBusyInviteId(null);
                          if (res.ok && res.groupId) {
                            router.push(`/group/${res.groupId}`);
                          }
                        }}
                        className="inline-flex items-center gap-1 rounded-xl bg-emerald-600 px-3 py-2 text-xs font-bold text-white transition hover:bg-emerald-700 disabled:opacity-60"
                      >
                        {isBusy && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                        Accept
                      </button>
                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={async () => {
                          setBusyInviteId(invite._id);
                          await respondToInvite(invite._id, 'decline');
                          setBusyInviteId(null);
                        }}
                        aria-label="Decline invite"
                        className="rounded-xl border border-slate-200 bg-white p-2 text-slate-500 transition hover:border-rose-200 hover:bg-rose-50 hover:text-rose-700 disabled:opacity-60"
                      >
                        <X className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        )}

        {fetching ? (
          <div className="space-y-3">
            {[1, 2, 3].map((i) => (
              <div
                key={i}
                className="h-24 animate-pulse rounded-2xl border border-slate-100 bg-white"
              />
            ))}
          </div>
        ) : groups.length === 0 ? (
          <div className="flex flex-col items-center rounded-3xl border border-dashed border-emerald-200 bg-white px-6 py-10 text-center">
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600">
              <Users className="h-7 w-7" />
            </div>
            <h3 className="mt-4 text-base font-bold text-slate-900">No groups yet</h3>
            <p className="mt-1 max-w-xs text-sm text-slate-500">
              Create a group for your trip, apartment, or dinner—or join one with an invite code.
            </p>
            <div className="mt-5 flex w-full max-w-xs gap-2.5">
              <button
                type="button"
                onClick={() => setShowCreate(true)}
                className="flex-1 rounded-xl bg-emerald-600 py-2.5 text-sm font-semibold text-white transition hover:bg-emerald-700"
              >
                Create Group
              </button>
              <button
                type="button"
                onClick={() => setShowJoin(true)}
                className="flex-1 rounded-xl border border-slate-200 bg-white py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
              >
                Join Code
              </button>
            </div>
          </div>
        ) : (
          <>
            {/* Active Groups */}
            <section className="space-y-3">
              <div className="flex items-center justify-between px-0.5">
                <h2 className="text-sm font-bold uppercase tracking-wider text-slate-500">
                  Active Trips ({activeGroups.length})
                </h2>
                {activeGroups.length > 0 && (
                  <span className="text-xs font-medium text-slate-400">
                    Tap a group to split bills
                  </span>
                )}
              </div>

              {activeGroups.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-slate-200 bg-white px-5 py-6 text-center text-sm text-slate-500">
                  No active trips right now. Start a new group above or browse your closed trip
                  history below.
                </div>
              ) : (
                <div className="space-y-3">
                  {activeGroups.map((group) => (
                    <Link
                      key={group._id}
                      href={`/group/${group._id}`}
                      className="group flex items-center gap-3.5 rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm transition hover:border-emerald-300 hover:shadow-md active:scale-[0.99]"
                    >
                      <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-emerald-100 to-teal-100 text-lg font-extrabold text-emerald-800">
                        {group.title.slice(0, 1).toUpperCase()}
                      </div>

                      <div className="min-w-0 flex-1">
                        <h3 className="truncate text-base font-bold text-slate-900 group-hover:text-emerald-800">
                          {group.title}
                        </h3>

                        <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-500">
                          <span className="inline-flex items-center gap-1">
                            <Users className="h-3.5 w-3.5" />
                            {group.members.length}{' '}
                            {group.members.length === 1 ? 'member' : 'members'}
                          </span>
                          <span className="inline-flex items-center gap-1">
                            <Receipt className="h-3.5 w-3.5" />
                            {group.expenseCount || 0}{' '}
                            {(group.expenseCount || 0) === 1 ? 'expense' : 'expenses'}
                          </span>
                          <span className="rounded-md bg-slate-100 px-1.5 py-0.5 font-mono text-[10px] font-semibold tracking-wider text-slate-600">
                            {group.inviteCode}
                          </span>
                        </div>
                      </div>

                      <div className="flex shrink-0 items-center gap-1.5 text-right">
                        <div>
                          <p className="text-sm font-extrabold text-slate-900">
                            {formatINR(group.totalSpent || 0)}
                          </p>
                          <p className="text-[10px] font-medium uppercase tracking-wide text-slate-400">
                            spent
                          </p>
                        </div>
                        <ChevronRight className="h-4 w-4 text-slate-300 transition group-hover:translate-x-0.5 group-hover:text-emerald-600" />
                      </div>
                    </Link>
                  ))}
                </div>
              )}
            </section>

            {/* Trip History (Closed / Read-Only) */}
            {closedGroups.length > 0 && (
              <section className="space-y-3 pt-1">
                <div className="flex items-center justify-between px-0.5">
                  <h2 className="inline-flex items-center gap-1.5 text-sm font-bold uppercase tracking-wider text-slate-500">
                    <History className="h-3.5 w-3.5" />
                    Trip History ({closedGroups.length})
                  </h2>
                  <span className="text-[11px] font-medium text-slate-400">Read-only</span>
                </div>

                <div className="space-y-2.5">
                  {closedGroups.map((group) => (
                    <Link
                      key={group._id}
                      href={`/group/${group._id}`}
                      className="group flex items-center gap-3.5 rounded-2xl border border-slate-200 bg-slate-50/90 p-4 transition hover:border-slate-300 hover:bg-white active:scale-[0.99]"
                    >
                      <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-slate-200 text-slate-600">
                        <Lock className="h-4 w-4" />
                      </div>

                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2">
                          <h3 className="truncate text-sm font-bold text-slate-800 group-hover:text-slate-950">
                            {group.title}
                          </h3>
                          <span className="shrink-0 rounded-full bg-slate-200/80 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-slate-600">
                            Closed
                          </span>
                        </div>
                        <p className="mt-1 truncate text-xs text-slate-500">
                          {formatClosedDate(group.closedAt)} · {group.members.length}{' '}
                          {group.members.length === 1 ? 'member' : 'members'} ·{' '}
                          {group.expenseCount || 0}{' '}
                          {(group.expenseCount || 0) === 1 ? 'expense' : 'expenses'}
                        </p>
                      </div>

                      <div className="flex shrink-0 items-center gap-1.5 text-right">
                        <div>
                          <p className="text-sm font-extrabold text-slate-700">
                            {formatINR(group.totalSpent || 0)}
                          </p>
                          <p className="text-[10px] font-medium uppercase tracking-wide text-slate-400">
                            history
                          </p>
                        </div>
                        <ChevronRight className="h-4 w-4 text-slate-300 transition group-hover:translate-x-0.5 group-hover:text-slate-600" />
                      </div>
                    </Link>
                  ))}
                </div>
              </section>
            )}
          </>
        )}
      </main>

      {/* Modals */}
      <CreateGroupModal
        open={showCreate}
        onClose={() => setShowCreate(false)}
        onCreated={(group, invitedCount) => {
          setShowCreate(false);
          setGroups((prev) => [group, ...prev]);
          showToast(
            invitedCount > 0
              ? `Created "${group.title}" & sent ${invitedCount} invite${invitedCount === 1 ? '' : 's'}!`
              : `Created "${group.title}"`
          );
          router.push(`/group/${group._id}`);
        }}
      />

      <JoinGroupModal
        open={showJoin}
        onClose={() => setShowJoin(false)}
        onJoined={(group, alreadyMember) => {
          setShowJoin(false);
          showToast(alreadyMember ? `Opened "${group.title}"` : `Joined "${group.title}"!`);
          router.push(`/group/${group._id}`);
        }}
      />

      <ProfileModal
        open={showProfile}
        onClose={() => setShowProfile(false)}
        onSaved={() => showToast('Profile updated')}
        onLogout={() => {
          showToast('Signed out', 'info');
          router.replace('/login');
        }}
      />
    </AppShell>
  );
}
