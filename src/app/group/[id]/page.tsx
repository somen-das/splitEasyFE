'use client';

import React, { useCallback, useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  BellRing,
  Check,
  CheckCircle2,
  ClipboardList,
  Copy,
  History,
  Loader2,
  Lock,
  MessageCircle,
  Plus,
  Receipt,
  RotateCcw,
  Share2,
  Smartphone,
  Trash2,
  UserPlus,
  Users,
  Wallet,
} from 'lucide-react';
import { AppShell } from '@/components/AppShell';
import { Avatar } from '@/components/Avatar';
import { AddExpenseModal } from '@/components/AddExpenseModal';
import { CloseTripModal } from '@/components/CloseTripModal';
import { ConfirmPaymentModal } from '@/components/ConfirmPaymentModal';
import { GroupTallyTab } from '@/components/GroupTallyTab';
import { InviteFriendsModal } from '@/components/InviteFriendsModal';
import { NotificationBell } from '@/components/NotificationBell';
import { ProfileModal } from '@/components/ProfileModal';
import { useAuth } from '@/components/AuthContext';
import { useRealtime } from '@/components/RealtimeProvider';
import { useToast } from '@/components/Toast';
import { api, getErrorMessage } from '@/lib/api';
import { copyToClipboard } from '@/lib/clipboard';
import {
  buildUpiLink,
  buildWhatsAppSummary,
  formatINR,
  formatRelativeDate,
} from '@/lib/format';
import type {
  Expense,
  Group,
  SettlementsResponse,
  SettlementTransaction,
  TallyItem,
} from '@/types';

type ActiveTab = 'expenses' | 'tally' | 'settle';

function formatClosedTimestamp(iso?: string | null): string {
  if (!iso) return '';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  return d.toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

export default function GroupWorkspacePage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();
  const { joinGroupRoom, leaveGroupRoom, subscribeGroupUpdates } = useRealtime();
  const { showToast } = useToast();

  const groupId = typeof params?.id === 'string' ? params.id : '';

  const [tab, setTab] = useState<ActiveTab>('expenses');
  const [group, setGroup] = useState<Group | null>(null);
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [tallyItems, setTallyItems] = useState<TallyItem[]>([]);
  const [settlements, setSettlements] = useState<SettlementsResponse | null>(null);
  const [totalSpent, setTotalSpent] = useState(0);
  const [nudgingUserId, setNodgingUserId] = useState<string | null>(null);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [showAddExpense, setShowAddExpense] = useState(false);
  const [showInviteFriends, setShowInviteFriends] = useState(false);
  const [showProfile, setShowProfile] = useState(false);
  const [showCloseTrip, setShowCloseTrip] = useState(false);
  const [activePaymentTx, setActivePaymentTx] = useState<SettlementTransaction | null>(null);

  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [undoingPaymentId, setUndoingPaymentId] = useState<string | null>(null);
  const [copiedInvite, setCopiedInvite] = useState(false);
  const [copiedSummary, setCopiedSummary] = useState(false);

  const loadWorkspace = useCallback(
    async (showSpinner = false) => {
      if (!groupId) return;
      if (showSpinner) setLoading(true);
      setError('');

      try {
        const [groupRes, expensesRes, settlementsRes, tallyRes] = await Promise.all([
          api.get<{ group: Group }>(`/groups/${groupId}`),
          api.get<{ expenses: Expense[]; totalSpent: number }>(`/groups/${groupId}/expenses`),
          api.get<SettlementsResponse>(`/groups/${groupId}/settlements`),
          api.get<{ items: TallyItem[] }>(`/groups/${groupId}/tally`).catch(() => ({
            data: { items: [] },
          })),
        ]);

        setGroup(groupRes.data.group);
        setExpenses(expensesRes.data.expenses || []);
        setTotalSpent(expensesRes.data.totalSpent || 0);
        setSettlements(settlementsRes.data);
        setTallyItems(tallyRes.data.items || []);
      } catch (err) {
        setError(getErrorMessage(err, 'Failed to load group workspace'));
      } finally {
        setLoading(false);
      }
    },
    [groupId]
  );

  useEffect(() => {
    if (authLoading) return;
    if (!user) {
      const next = encodeURIComponent(`/group/${groupId}`);
      router.replace(`/login?next=${next}`);
      return;
    }
    loadWorkspace(true);
  }, [authLoading, user, groupId, router, loadWorkspace]);

  // Real-time room subscription + live auto-refresh on group updates
  useEffect(() => {
    if (!user || !groupId) return undefined;
    joinGroupRoom(groupId);
    const unsubscribe = subscribeGroupUpdates((event) => {
      if (event.groupId === groupId) {
        loadWorkspace(false);
      }
    });
    return () => {
      unsubscribe();
      leaveGroupRoom(groupId);
    };
  }, [user, groupId, joinGroupRoom, leaveGroupRoom, subscribeGroupUpdates, loadWorkspace]);

  const isClosed = group?.status === 'closed' || settlements?.status === 'closed';

  const memberNameMap = useMemo(() => {
    const map = new Map<string, string>();
    (group?.members || []).forEach((m) => map.set(m.userId, m.name));
    return map;
  }, [group]);

  const currentUserBalance = useMemo(() => {
    if (!user || !settlements) return 0;
    const entry = settlements.balances.find((b) => b.userId === user._id);
    return entry?.netBalance || 0;
  }, [user, settlements]);

  const getInviteUrl = () => {
    if (typeof window === 'undefined' || !group) return '';
    return `${window.location.origin}/join/${group.inviteCode}`;
  };

  const handleCopyInviteLink = async () => {
    const url = getInviteUrl();
    if (!url) return;
    const ok = await copyToClipboard(url);
    if (ok) {
      setCopiedInvite(true);
      showToast('Invite link copied!');
      window.setTimeout(() => setCopiedInvite(false), 2000);
    } else {
      showToast(`Code: ${group?.inviteCode}`, 'info');
    }
  };

  const handleNativeShare = async () => {
    const url = getInviteUrl();
    if (!group || !url) return;
    if (typeof navigator !== 'undefined' && navigator.share) {
      try {
        await navigator.share({
          title: `Join "${group.title}" on SplitEasy`,
          text: `Track and split expenses for ${group.title} using invite code ${group.inviteCode}`,
          url,
        });
        return;
      } catch {
        // User cancelled or share failed; fall back to copy
      }
    }
    handleCopyInviteLink();
  };

  const handleCopyWhatsAppSummary = async () => {
    if (!group || !settlements) return;
    const text = buildWhatsAppSummary({
      groupTitle: group.title,
      totalSpent: settlements.totalSpent,
      transactions: settlements.transactions,
      inviteUrl: isClosed ? undefined : getInviteUrl(),
      isClosed,
    });
    const ok = await copyToClipboard(text);
    if (ok) {
      setCopiedSummary(true);
      showToast('WhatsApp summary copied!');
      window.setTimeout(() => setCopiedSummary(false), 2000);
    } else {
      showToast('Could not copy summary', 'error');
    }
  };

  const handleOpenWhatsApp = () => {
    if (!group || !settlements) return;
    const text = buildWhatsAppSummary({
      groupTitle: group.title,
      totalSpent: settlements.totalSpent,
      transactions: settlements.transactions,
      inviteUrl: isClosed ? undefined : getInviteUrl(),
      isClosed,
    });
    window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, '_blank', 'noopener,noreferrer');
  };

  const handleDeleteExpense = async (expenseId: string) => {
    if (isClosed) return;
    if (confirmDeleteId !== expenseId) {
      setConfirmDeleteId(expenseId);
      return;
    }

    setDeletingId(expenseId);
    try {
      await api.delete(`/groups/${groupId}/expenses/${expenseId}`);
      setConfirmDeleteId(null);
      showToast('Expense deleted', 'info');
      await loadWorkspace(false);
    } catch (err) {
      showToast(getErrorMessage(err, 'Could not delete expense'), 'error');
    } finally {
      setDeletingId(null);
    }
  };

  const handleUndoPayment = async (paymentId: string) => {
    if (isClosed) return;
    setUndoingPaymentId(paymentId);
    try {
      await api.delete(`/groups/${groupId}/settlements/${paymentId}`);
      showToast('Payment undone', 'info');
      await loadWorkspace(false);
    } catch (err) {
      showToast(getErrorMessage(err, 'Could not undo payment'), 'error');
    } finally {
      setUndoingPaymentId(null);
    }
  };

  const handleNudgeDebtor = async (toUserId: string, name: string) => {
    if (isClosed) return;
    setNodgingUserId(toUserId);
    try {
      const { data } = await api.post<{ message: string }>(
        `/groups/${groupId}/settlements/nudge`,
        { toUserId }
      );
      showToast(data.message || `Sent reminder to ${name.split(' ')[0]}!`);
    } catch (err) {
      showToast(getErrorMessage(err, 'Could not send reminder'), 'error');
    } finally {
      setNodgingUserId(null);
    }
  };

  if (authLoading || loading) {
    return (
      <AppShell>
        <div className="flex flex-1 flex-col items-center justify-center gap-3">
          <Loader2 className="h-7 w-7 animate-spin text-emerald-600" />
          <p className="text-xs font-medium text-slate-500">Loading group workspace...</p>
        </div>
      </AppShell>
    );
  }

  if (!user) return null;

  if (error || !group) {
    return (
      <AppShell>
        <header className="sticky top-0 z-30 flex items-center gap-3 border-b border-slate-100 bg-white px-4 py-3 safe-pt">
          <Link
            href="/dashboard"
            className="rounded-xl p-2 text-slate-600 transition hover:bg-slate-100"
            aria-label="Back to dashboard"
          >
            <ArrowLeft className="h-5 w-5" />
          </Link>
          <h1 className="text-base font-bold text-slate-900">Group</h1>
        </header>
        <div className="flex flex-1 flex-col items-center justify-center px-6 text-center">
          <div className="rounded-2xl border border-rose-200 bg-rose-50 px-5 py-4 text-sm text-rose-700">
            {error || 'Group not found.'}
          </div>
          <div className="mt-4 flex gap-3">
            <button
              type="button"
              onClick={() => loadWorkspace(true)}
              className="rounded-xl bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-700"
            >
              Retry
            </button>
            <Link
              href="/dashboard"
              className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
            >
              Back to Dashboard
            </Link>
          </div>
        </div>
      </AppShell>
    );
  }

  const pendingCount = settlements?.transactions.length || 0;
  const completedPayments = settlements?.payments || [];
  const closedDateText = formatClosedTimestamp(group.closedAt || settlements?.closedAt);
  const closedByText = group.closedByName || settlements?.closedByName || '';
  const isCreator = group.createdBy === user._id;
  const creatorName = memberNameMap.get(group.createdBy) || 'the trip creator';

  return (
    <AppShell>
      {/* Sticky Header + Tab Switcher */}
      <header className="sticky top-0 z-30 border-b border-emerald-100 bg-white/95 backdrop-blur-md safe-pt">
        <div className="flex items-center justify-between gap-2 px-3 py-3">
          <div className="flex min-w-0 items-center gap-2">
            <Link
              href="/dashboard"
              className="shrink-0 rounded-xl p-2 text-slate-600 transition hover:bg-emerald-50 hover:text-emerald-800"
              aria-label="Back to dashboard"
            >
              <ArrowLeft className="h-5 w-5" />
            </Link>
            <div className="min-w-0">
              <h1 className="truncate text-base font-extrabold leading-tight text-slate-900">
                {group.title}
              </h1>
              <p className="text-[11px] font-medium text-slate-500">
                {group.members.length} {group.members.length === 1 ? 'member' : 'members'}
                {isClosed ? (
                  <span className="text-slate-400"> · Read-only history</span>
                ) : (
                  <>
                    {' '}
                    · Code{' '}
                    <span className="font-mono font-bold text-emerald-700">{group.inviteCode}</span>
                  </>
                )}
              </p>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            <NotificationBell />
            {isClosed ? (
              <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-slate-100 px-3 py-1.5 text-xs font-bold text-slate-700">
                <Lock className="h-3.5 w-3.5" />
                Closed
              </span>
            ) : (
              <button
                type="button"
                onClick={handleNativeShare}
                className="flex shrink-0 items-center gap-1.5 rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs font-semibold text-emerald-800 transition hover:bg-emerald-100"
                aria-label="Share invite link"
              >
                <Share2 className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Invite</span>
              </button>
            )}
          </div>
        </div>

        {/* Three Tabs */}
        <div className="px-4 pb-3">
          <div className="grid grid-cols-3 rounded-2xl bg-slate-100 p-1">
            <button
              type="button"
              onClick={() => setTab('expenses')}
              className={`flex items-center justify-center gap-1 rounded-xl py-2.5 text-xs font-semibold transition sm:text-sm ${
                tab === 'expenses'
                  ? 'bg-white text-emerald-700 shadow-sm'
                  : 'text-slate-500 hover:text-slate-700'
              }`}
            >
              <Receipt className="h-4 w-4" />
              Expenses
            </button>
            <button
              type="button"
              onClick={() => setTab('tally')}
              className={`flex items-center justify-center gap-1 rounded-xl py-2.5 text-xs font-semibold transition sm:text-sm ${
                tab === 'tally'
                  ? 'bg-white text-emerald-700 shadow-sm'
                  : 'text-slate-500 hover:text-slate-700'
              }`}
            >
              <ClipboardList className="h-4 w-4" />
              Daily Tally
              {tallyItems.some((item) => item.count > 0) && (
                <span className="rounded-full bg-emerald-100 px-1.5 py-0.5 text-[10px] font-bold leading-none text-emerald-800">
                  {tallyItems.reduce((sum, item) => sum + item.count, 0)}
                </span>
              )}
            </button>
            <button
              type="button"
              onClick={() => setTab('settle')}
              className={`flex items-center justify-center gap-1 rounded-xl py-2.5 text-xs font-semibold transition sm:text-sm ${
                tab === 'settle'
                  ? 'bg-white text-emerald-700 shadow-sm'
                  : 'text-slate-500 hover:text-slate-700'
              }`}
            >
              <Wallet className="h-4 w-4" />
              Settle Up
              {!isClosed && pendingCount > 0 && (
                <span
                  className={`rounded-full px-1.5 py-0.5 text-[10px] font-bold leading-none ${
                    tab === 'settle'
                      ? 'bg-emerald-100 text-emerald-800'
                      : 'bg-slate-200 text-slate-700'
                  }`}
                >
                  {pendingCount}
                </span>
              )}
            </button>
          </div>
        </div>
      </header>

      <main className={`relative flex-1 px-4 pt-4 ${isClosed ? 'pb-12' : 'pb-28'}`}>
        {/* Closed Trip Read-Only Banner */}
        {isClosed && (
          <div className="mb-4 flex items-start gap-3 rounded-2xl border border-slate-200 bg-slate-900 px-4 py-3.5 text-white shadow-sm">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-white/10">
              <Lock className="h-4 w-4 text-emerald-300" />
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-xs font-bold uppercase tracking-wider text-emerald-300">
                Trip Closed · History View
              </p>
              <p className="mt-0.5 text-xs leading-relaxed text-slate-200">
                All payments are complete
                {closedDateText ? ` (${closedDateText})` : ''}
                {closedByText ? ` · Closed by ${closedByText}` : ''}. Nobody can add, edit, or
                delete anything in this group.
              </p>
            </div>
          </div>
        )}

        {tab === 'expenses' ? (
          <div className="space-y-4">
            {/* Total Spent Hero Card */}
            <section
              className={`relative overflow-hidden rounded-3xl p-5 text-white shadow-lg ${
                isClosed
                  ? 'bg-gradient-to-br from-slate-700 via-slate-800 to-teal-900 shadow-slate-900/15'
                  : 'bg-gradient-to-br from-emerald-600 via-emerald-600 to-teal-700 shadow-emerald-900/15'
              }`}
            >
              <div className="pointer-events-none absolute -right-10 -top-10 h-32 w-32 rounded-full bg-white/10 blur-2xl" />
              <div className="relative flex items-start justify-between gap-3">
                <div>
                  <p className="text-xs font-medium uppercase tracking-wider text-emerald-100">
                    {isClosed ? 'Final Trip Spend' : 'Total Group Spent'}
                  </p>
                  <p className="mt-1 text-3xl font-extrabold tracking-tight">
                    {formatINR(totalSpent)}
                  </p>
                  <p className="mt-1 text-xs text-emerald-100/90">
                    {expenses.length} {expenses.length === 1 ? 'expense' : 'expenses'} recorded
                  </p>
                </div>

                <div
                  className={`rounded-2xl px-3 py-2 text-right backdrop-blur ${
                    isClosed
                      ? 'bg-white/15 text-emerald-200'
                      : currentUserBalance > 0
                        ? 'bg-white/20 text-white'
                        : currentUserBalance < 0
                          ? 'bg-rose-950/30 text-rose-50'
                          : 'bg-white/15 text-emerald-50'
                  }`}
                >
                  <p className="text-[10px] font-semibold uppercase tracking-wide opacity-90">
                    {isClosed
                      ? 'Status'
                      : currentUserBalance > 0
                        ? 'You get back'
                        : currentUserBalance < 0
                          ? 'You owe'
                          : 'Your balance'}
                  </p>
                  <p className="text-sm font-extrabold">
                    {isClosed
                      ? 'Settled'
                      : currentUserBalance === 0
                        ? 'Settled'
                        : formatINR(Math.abs(currentUserBalance))}
                  </p>
                </div>
              </div>
            </section>

            {/* Members + Shareable Invite Link Card */}
            <section className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm">
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-slate-500">
                  <Users className="h-3.5 w-3.5" />
                  Members ({group.members.length})
                </div>
                {!isClosed ? (
                  <div className="flex shrink-0 items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => setShowInviteFriends(true)}
                      className="inline-flex items-center gap-1 rounded-xl border border-emerald-200 bg-white px-2.5 py-1.5 text-xs font-bold text-emerald-700 transition hover:bg-emerald-50"
                    >
                      <UserPlus className="h-3.5 w-3.5" />
                      Friends
                    </button>
                    <button
                      type="button"
                      onClick={handleCopyInviteLink}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-50 px-3 py-1.5 text-xs font-bold text-emerald-700 transition hover:bg-emerald-100"
                    >
                      {copiedInvite ? (
                        <>
                          <Check className="h-3.5 w-3.5" />
                          Copied Link
                        </>
                      ) : (
                        <>
                          <Copy className="h-3.5 w-3.5" />
                          Copy Invite Link
                        </>
                      )}
                    </button>
                  </div>
                ) : (
                  <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2.5 py-1 text-[10px] font-semibold text-slate-500">
                    <Lock className="h-3 w-3" />
                    Locked snapshot
                  </span>
                )}
              </div>

              <div className="mt-3 flex gap-2.5 overflow-x-auto pb-1 no-scrollbar">
                {group.members.map((member) => (
                  <div
                    key={member.userId}
                    className="flex shrink-0 items-center gap-2 rounded-full border border-slate-100 bg-slate-50 py-1 pl-1 pr-3"
                  >
                    <Avatar name={member.name} seed={member.userId} size="xs" />
                    <span className="max-w-[110px] truncate text-xs font-semibold text-slate-700">
                      {member.userId === user._id ? 'You' : member.name.split(' ')[0]}
                    </span>
                    {member.upiId && (
                      <span
                        className="h-1.5 w-1.5 rounded-full bg-emerald-500"
                        title={`UPI set: ${member.upiId}`}
                      />
                    )}
                  </div>
                ))}
              </div>
            </section>

            {/* Expense List */}
            <section className="space-y-3">
              <div className="flex items-center justify-between px-0.5">
                <h2 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                  {isClosed ? 'Expense History' : 'Expenses'}
                </h2>
                {expenses.length > 0 && (
                  <button
                    type="button"
                    onClick={() => setTab('settle')}
                    className="text-xs font-semibold text-emerald-700 hover:underline"
                  >
                    {isClosed ? 'View final summary' : 'View settlements'}
                  </button>
                )}
              </div>

              {expenses.length === 0 ? (
                <div className="flex flex-col items-center rounded-3xl border border-dashed border-emerald-200 bg-white px-6 py-10 text-center">
                  <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600">
                    <Receipt className="h-7 w-7" />
                  </div>
                  <h3 className="mt-3 text-base font-bold text-slate-900">No expenses recorded</h3>
                  <p className="mt-1 max-w-xs text-sm text-slate-500">
                    {isClosed
                      ? 'This trip was closed with no expenses.'
                      : 'Tap the + button below to add your first shared bill.'}
                  </p>
                  {!isClosed && (
                    <button
                      type="button"
                      onClick={() => setShowAddExpense(true)}
                      className="mt-4 inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-emerald-700"
                    >
                      <Plus className="h-4 w-4 stroke-[2.5]" />
                      Add First Expense
                    </button>
                  )}
                </div>
              ) : (
                <div className="space-y-2.5">
                  {expenses.map((expense) => {
                    const payerId =
                      typeof expense.paidBy === 'string'
                        ? expense.paidBy
                        : expense.paidBy?._id || '';
                    const payerName =
                      typeof expense.paidBy === 'object' && expense.paidBy?.name
                        ? expense.paidBy.name
                        : memberNameMap.get(payerId) || 'Member';
                    const isPayerMe = payerId === user._id;
                    const mySplit = expense.splitBetween.find(
                      (s) => String(s.userId) === user._id
                    );
                    const myOwed = mySplit ? mySplit.owedAmount : 0;
                    const myDelta = (isPayerMe ? expense.amount : 0) - myOwed;
                    const isConfirming = confirmDeleteId === expense._id;
                    const isDeleting = deletingId === expense._id;

                    return (
                      <div
                        key={expense._id}
                        className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm"
                      >
                        <div className="flex items-start gap-3">
                          <Avatar name={payerName} seed={payerId} size="md" />

                          <div className="min-w-0 flex-1">
                            <div className="flex items-start justify-between gap-2">
                              <div className="min-w-0">
                                <h3 className="truncate text-sm font-bold text-slate-900">
                                  {expense.title}
                                </h3>
                                <p className="mt-0.5 text-xs text-slate-500">
                                  <span className="font-semibold text-slate-700">
                                    {isPayerMe ? 'You' : payerName}
                                  </span>{' '}
                                  paid · {expense.splitBetween.length}{' '}
                                  {expense.splitBetween.length === 1 ? 'person' : 'people'} ·{' '}
                                  {formatRelativeDate(expense.createdAt)}
                                </p>
                              </div>

                              <p className="shrink-0 text-sm font-extrabold text-slate-900">
                                {formatINR(expense.amount)}
                              </p>
                            </div>

                            <div className="mt-2.5 flex items-center justify-between gap-2">
                              <span
                                className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                                  myDelta > 0.005
                                    ? 'bg-emerald-50 text-emerald-700'
                                    : myDelta < -0.005
                                      ? 'bg-rose-50 text-rose-700'
                                      : 'bg-slate-100 text-slate-500'
                                }`}
                              >
                                {isClosed
                                  ? mySplit
                                    ? `Your share ${formatINR(myOwed)}`
                                    : 'Not involved'
                                  : myDelta > 0.005
                                    ? `You lent ${formatINR(myDelta)}`
                                    : myDelta < -0.005
                                      ? `You owe ${formatINR(Math.abs(myDelta))}`
                                      : mySplit
                                        ? 'Even'
                                        : 'Not involved'}
                              </span>

                              {!isClosed && (
                                <div className="flex items-center gap-1.5">
                                  {isConfirming && (
                                    <button
                                      type="button"
                                      onClick={() => setConfirmDeleteId(null)}
                                      className="rounded-lg px-2 py-1 text-[11px] font-semibold text-slate-500 hover:bg-slate-100"
                                    >
                                      Cancel
                                    </button>
                                  )}
                                  <button
                                    type="button"
                                    disabled={isDeleting}
                                    onClick={() => handleDeleteExpense(expense._id)}
                                    className={`inline-flex items-center gap-1 rounded-lg px-2 py-1 text-[11px] font-semibold transition ${
                                      isConfirming
                                        ? 'bg-rose-600 text-white hover:bg-rose-700'
                                        : 'text-slate-400 hover:bg-rose-50 hover:text-rose-600'
                                    }`}
                                    aria-label={
                                      isConfirming ? 'Confirm delete expense' : 'Delete expense'
                                    }
                                  >
                                    {isDeleting ? (
                                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                                    ) : (
                                      <Trash2 className="h-3.5 w-3.5" />
                                    )}
                                    {isConfirming && <span>Delete</span>}
                                  </button>
                                </div>
                              )}
                            </div>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </section>
          </div>
        ) : tab === 'tally' ? (
          <GroupTallyTab
            groupId={groupId}
            members={group.members}
            currentUserId={user._id}
            items={tallyItems}
            isClosed={Boolean(isClosed)}
            onRefresh={() => loadWorkspace(false)}
            onConvertedToExpense={async () => {
              await loadWorkspace(false);
              setTab('expenses');
            }}
          />
        ) : (
          /* Settle Up Tab */
          <div className="space-y-4">
            {/* Copy WhatsApp Summary Top Actions */}
            <div className="flex gap-2">
              <button
                type="button"
                onClick={handleCopyWhatsAppSummary}
                className="flex flex-1 items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-emerald-600 to-teal-600 px-4 py-3 text-sm font-bold text-white shadow-md shadow-emerald-700/15 transition hover:from-emerald-700 hover:to-teal-700"
              >
                {copiedSummary ? (
                  <>
                    <Check className="h-4 w-4" />
                    Copied Summary!
                  </>
                ) : (
                  <>
                    <Copy className="h-4 w-4" />
                    Copy WhatsApp Summary
                  </>
                )}
              </button>
              <button
                type="button"
                onClick={handleOpenWhatsApp}
                className="flex shrink-0 items-center justify-center rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-emerald-700 transition hover:bg-emerald-100"
                aria-label="Open in WhatsApp"
                title="Share directly on WhatsApp"
              >
                <MessageCircle className="h-5 w-5" />
              </button>
            </div>

            {/* Close Trip Control Card (shown only while trip is still active) */}
            {!isClosed && (
              <section
                className={`rounded-2xl border p-4 shadow-sm ${
                  pendingCount === 0
                    ? 'border-emerald-300 bg-emerald-50/70'
                    : 'border-slate-200 bg-white'
                }`}
              >
                <div className="flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <h3 className="flex items-center gap-1.5 text-sm font-bold text-slate-900">
                      <Lock className="h-4 w-4 text-slate-600" />
                      Close Trip
                    </h3>
                    <p className="mt-0.5 text-xs text-slate-500">
                      {!isCreator
                        ? pendingCount === 0
                          ? `All payments are complete. Waiting for ${creatorName.split(' ')[0]} to close this trip.`
                          : `Only ${creatorName.split(' ')[0]} (trip creator) can close this trip once all ${pendingCount} payment${
                              pendingCount === 1 ? '' : 's'
                            } are done.`
                        : pendingCount === 0
                          ? 'All payments are complete. Ready to lock into read-only history.'
                          : `Complete ${pendingCount} remaining payment${
                              pendingCount === 1 ? '' : 's'
                            } to close this trip.`}
                    </p>
                  </div>
                  {isCreator ? (
                    <button
                      type="button"
                      disabled={pendingCount > 0}
                      onClick={() => setShowCloseTrip(true)}
                      className={`shrink-0 rounded-xl px-3.5 py-2 text-xs font-bold transition ${
                        pendingCount === 0
                          ? 'bg-slate-900 text-white shadow-sm hover:bg-slate-800'
                          : 'cursor-not-allowed bg-slate-100 text-slate-400'
                      }`}
                    >
                      Close Trip
                    </button>
                  ) : (
                    <span className="shrink-0 rounded-full bg-slate-100 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide text-slate-500">
                      Creator only
                    </span>
                  )}
                </div>
              </section>
            )}

            {/* Pending Settlements OR All Settled Card */}
            <section className="space-y-3">
              <div className="flex items-center justify-between px-0.5">
                <h2 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                  {isClosed
                    ? 'Settlement Status'
                    : `Minimum Settlements (${pendingCount})`}
                </h2>
                {!isClosed && (
                  <span className="text-[11px] font-medium text-emerald-700">
                    Debt simplified
                  </span>
                )}
              </div>

              {pendingCount === 0 ? (
                <div className="flex flex-col items-center rounded-3xl border border-emerald-200 bg-emerald-50/60 px-6 py-7 text-center">
                  <CheckCircle2 className="h-11 w-11 text-emerald-600" />
                  <h3 className="mt-3 text-base font-bold text-emerald-950">
                    {isClosed ? 'Trip completed & settled!' : 'All settled up!'}
                  </h3>
                  <p className="mt-1 text-sm text-emerald-800/80">
                    {isClosed
                      ? `This trip is archived in read-only history${
                          closedDateText ? ` as of ${closedDateText}` : ''
                        }.`
                      : `Everyone in ${group.title} is completely even. You can close the trip above.`}
                  </p>
                </div>
              ) : (
                <div className="space-y-3">
                  {settlements?.transactions.map((tx, idx) => {
                    const isReceiverMe = tx.toId === user._id;
                    const isSenderMe = tx.fromId === user._id;
                    const upiHref = tx.toUpi
                      ? buildUpiLink({
                          toUpi: tx.toUpi,
                          amount: tx.amount,
                          toName: tx.toName,
                          note: `${group.title} settlement`,
                        })
                      : '';

                    return (
                      <div
                        key={`${tx.fromId}-${tx.toId}-${idx}`}
                        className={`rounded-2xl border bg-white p-4 shadow-sm ${
                          isSenderMe
                            ? 'border-emerald-300 ring-1 ring-emerald-500/10'
                            : 'border-slate-200/80'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-3">
                          <div className="flex min-w-0 items-center gap-2">
                            <Avatar name={tx.fromName} seed={tx.fromId} size="sm" />
                            <div className="min-w-0">
                              <div className="flex flex-wrap items-center gap-1.5 text-sm font-bold text-slate-900">
                                <span className="truncate">
                                  {isSenderMe ? 'You' : tx.fromName}
                                </span>
                                <ArrowRight className="h-3.5 w-3.5 shrink-0 text-emerald-600" />
                                <span className="truncate">
                                  {isReceiverMe ? 'You' : tx.toName}
                                </span>
                              </div>
                              <p className="mt-0.5 text-[11px] text-slate-500">
                                {tx.toUpi ? (
                                  <span className="inline-flex items-center gap-1 font-mono text-slate-600">
                                    <Smartphone className="h-3 w-3 text-emerald-600" />
                                    {tx.toUpi}
                                  </span>
                                ) : (
                                  'No UPI ID added yet'
                                )}
                              </p>
                            </div>
                          </div>

                          <p className="shrink-0 text-lg font-extrabold tracking-tight text-slate-900">
                            {formatINR(tx.amount)}
                          </p>
                        </div>

                        <div className="mt-3.5 space-y-2">
                          {isReceiverMe ? (
                            <>
                              <div className="flex gap-2">
                                <button
                                  type="button"
                                  onClick={() => setActivePaymentTx(tx)}
                                  className="flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-emerald-600 px-3 py-2.5 text-xs font-bold text-white shadow-sm transition hover:bg-emerald-700 active:scale-[0.99]"
                                >
                                  <CheckCircle2 className="h-4 w-4" />
                                  Mark as Paid (Received)
                                </button>
                                <button
                                  type="button"
                                  disabled={nudgingUserId === tx.fromId}
                                  onClick={() => handleNudgeDebtor(tx.fromId, tx.fromName)}
                                  className="inline-flex shrink-0 items-center justify-center gap-1 rounded-xl border border-amber-200 bg-amber-50 px-3 py-2.5 text-xs font-bold text-amber-800 transition hover:bg-amber-100 disabled:opacity-60"
                                  title={`Send friendly reminder to ${tx.fromName.split(' ')[0]}`}
                                >
                                  {nudgingUserId === tx.fromId ? (
                                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                                  ) : (
                                    <BellRing className="h-3.5 w-3.5" />
                                  )}
                                  Nudge
                                </button>
                              </div>
                              {!tx.toUpi && (
                                <button
                                  type="button"
                                  onClick={() => setShowProfile(true)}
                                  className="flex w-full items-center justify-center gap-1.5 rounded-xl border border-amber-200 bg-amber-50 py-2 text-[11px] font-semibold text-amber-900 transition hover:bg-amber-100"
                                >
                                  <Smartphone className="h-3 w-3" />
                                  Add your UPI ID so {tx.fromName.split(' ')[0]} can pay via UPI
                                </button>
                              )}
                            </>
                          ) : isSenderMe ? (
                            <>
                              {tx.toUpi ? (
                                <a
                                  href={upiHref}
                                  className="flex w-full items-center justify-center gap-1.5 rounded-xl bg-emerald-600 px-3 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-emerald-700 active:scale-[0.99]"
                                >
                                  <Smartphone className="h-4 w-4" />
                                  Pay via UPI
                                  <ArrowUpRight className="h-4 w-4" />
                                </a>
                              ) : (
                                <div className="flex w-full items-center justify-center gap-1.5 rounded-xl border border-dashed border-slate-200 bg-slate-50 py-2.5 text-xs font-medium text-slate-500">
                                  <Smartphone className="h-3.5 w-3.5" />
                                  Ask {tx.toName.split(' ')[0]} to add a UPI ID for instant pay
                                </div>
                              )}
                              <div className="flex items-center justify-center gap-1.5 rounded-xl border border-slate-100 bg-slate-50 px-3 py-2 text-[11px] font-medium text-slate-600">
                                <Lock className="h-3 w-3 shrink-0 text-slate-400" />
                                Waiting for {tx.toName.split(' ')[0]} to confirm payment received
                              </div>
                            </>
                          ) : (
                            <div className="flex items-center justify-center gap-1.5 rounded-xl border border-slate-100 bg-slate-50 px-3 py-2.5 text-[11px] font-medium text-slate-500">
                              <Lock className="h-3 w-3 shrink-0 text-slate-400" />
                              Only {tx.toName.split(' ')[0]} (receiver) can mark this as paid
                            </div>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </section>

            {/* Completed Payment History */}
            {completedPayments.length > 0 && (
              <section className="space-y-3 pt-1">
                <h2 className="inline-flex items-center gap-1.5 px-0.5 text-xs font-bold uppercase tracking-wider text-slate-500">
                  <History className="h-3.5 w-3.5" />
                  Completed Payments ({completedPayments.length})
                </h2>

                <div className="divide-y divide-slate-100 overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm">
                  {completedPayments.map((payment) => {
                    const isUndoing = undoingPaymentId === payment._id;
                    return (
                      <div
                        key={payment._id}
                        className="flex items-center justify-between gap-3 px-4 py-3"
                      >
                        <div className="flex min-w-0 items-center gap-2.5">
                          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-emerald-50 text-emerald-600">
                            <Check className="h-4 w-4 stroke-[2.5]" />
                          </div>
                          <div className="min-w-0">
                            <p className="truncate text-xs font-bold text-slate-800">
                              {payment.fromId === user._id ? 'You' : payment.fromName} paid{' '}
                              {payment.toId === user._id ? 'You' : payment.toName}
                            </p>
                            <p className="text-[11px] text-slate-500">
                              {formatRelativeDate(payment.paidAt)}
                              {payment.recordedByName
                                ? ` · Logged by ${payment.recordedByName.split(' ')[0]}`
                                : ''}
                            </p>
                          </div>
                        </div>

                        <div className="flex shrink-0 items-center gap-2">
                          <span className="text-sm font-extrabold text-emerald-700">
                            {formatINR(payment.amount)}
                          </span>
                          {!isClosed && payment.toId === user._id && (
                            <button
                              type="button"
                              disabled={isUndoing}
                              onClick={() => handleUndoPayment(payment._id)}
                              className="rounded-lg p-1.5 text-slate-400 transition hover:bg-rose-50 hover:text-rose-600"
                              title="Undo payment"
                              aria-label="Undo recorded payment"
                            >
                              {isUndoing ? (
                                <Loader2 className="h-3.5 w-3.5 animate-spin" />
                              ) : (
                                <RotateCcw className="h-3.5 w-3.5" />
                              )}
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </section>
            )}

            {/* Net Balance Summary per Member */}
            <section className="space-y-3 pt-1">
              <h2 className="px-0.5 text-xs font-bold uppercase tracking-wider text-slate-500">
                {isClosed ? 'Final Member Summary' : 'Net Balances'}
              </h2>

              <div className="divide-y divide-slate-100 overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm">
                {(settlements?.balances || []).map((member) => {
                  const isMe = member.userId === user._id;
                  const positive = member.netBalance > 0;
                  const negative = member.netBalance < 0;

                  return (
                    <div key={member.userId} className="flex items-center gap-3 px-4 py-3.5">
                      <Avatar name={member.name} seed={member.userId} size="md" />
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-bold text-slate-900">
                          {member.name}
                          {isMe && (
                            <span className="ml-1.5 text-xs font-medium text-slate-400">
                              (You)
                            </span>
                          )}
                        </p>
                        <p className="mt-0.5 text-xs text-slate-500">
                          Paid {formatINR(member.totalPaid)} · Share {formatINR(member.totalOwed)}
                        </p>
                      </div>
                      <div className="shrink-0 text-right">
                        <p
                          className={`text-sm font-extrabold ${
                            positive
                              ? 'text-emerald-700'
                              : negative
                                ? 'text-rose-600'
                                : 'text-slate-400'
                          }`}
                        >
                          {positive
                            ? `+${formatINR(member.netBalance)}`
                            : negative
                              ? `-${formatINR(Math.abs(member.netBalance))}`
                              : formatINR(0)}
                        </p>
                        <p className="text-[10px] font-semibold uppercase tracking-wide text-slate-400">
                          {positive ? 'gets back' : negative ? 'owes' : 'settled'}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>
          </div>
        )}
      </main>

      {/* Sticky Floating Add Expense Button (only for active trips on Expenses tab) */}
      {!isClosed && tab === 'expenses' && (
        <div className="pointer-events-none fixed inset-x-0 bottom-0 z-40 mx-auto flex max-w-lg justify-end px-5 pb-5 safe-pb">
          <button
            type="button"
            onClick={() => setShowAddExpense(true)}
            aria-label="Add expense"
            className="pointer-events-auto flex h-14 w-14 items-center justify-center rounded-full bg-gradient-to-br from-emerald-500 to-teal-600 text-white shadow-xl shadow-emerald-900/30 transition hover:scale-105 hover:from-emerald-600 hover:to-teal-700 active:scale-95"
          >
            <Plus className="h-7 w-7 stroke-[2.5]" />
          </button>
        </div>
      )}

      {/* Modals */}
      {!isClosed && (
        <>
          <AddExpenseModal
            open={showAddExpense}
            onClose={() => setShowAddExpense(false)}
            groupId={groupId}
            members={group.members}
            currentUserId={user._id}
            onAdded={async () => {
              showToast('Expense added!');
              await loadWorkspace(false);
            }}
          />

          <InviteFriendsModal
            open={showInviteFriends}
            onClose={() => setShowInviteFriends(false)}
            groupId={groupId}
            groupTitle={group.title}
            existingMembers={group.members}
            onSent={(count) => {
              if (count > 0) {
                showToast(`Sent ${count} group invite${count === 1 ? '' : 's'}!`);
              } else {
                showToast('Selected friends already invited or joined.', 'info');
              }
            }}
          />

          <ConfirmPaymentModal
            open={Boolean(activePaymentTx)}
            onClose={() => setActivePaymentTx(null)}
            groupId={groupId}
            transaction={activePaymentTx}
            isFinalPayment={pendingCount === 1}
            canCloseTrip={isCreator}
            onConfirmed={async ({ groupClosed, settlements: updatedSettlements }) => {
              setSettlements(updatedSettlements);
              if (groupClosed) {
                setGroup((prev) =>
                  prev
                    ? {
                        ...prev,
                        status: 'closed',
                        closedAt: updatedSettlements.closedAt,
                        closedByName: updatedSettlements.closedByName,
                      }
                    : prev
                );
                showToast('Final payment done — trip closed and moved to history!');
              } else {
                showToast('Payment marked as completed!');
              }
              await loadWorkspace(false);
            }}
          />

          <CloseTripModal
            open={showCloseTrip}
            onClose={() => setShowCloseTrip(false)}
            groupId={groupId}
            groupTitle={group.title}
            expenseCount={expenses.length}
            onClosed={(closedGroup) => {
              setGroup(closedGroup);
              setSettlements((prev) =>
                prev
                  ? {
                      ...prev,
                      status: 'closed',
                      closedAt: closedGroup.closedAt || null,
                      closedByName: closedGroup.closedByName || '',
                    }
                  : prev
              );
              showToast('Trip closed and archived to history!');
            }}
          />
        </>
      )}

      <ProfileModal
        open={showProfile}
        onClose={() => setShowProfile(false)}
        onSaved={async () => {
          showToast('UPI ID updated!');
          await loadWorkspace(false);
        }}
      />
    </AppShell>
  );
}
