export interface User {
  id: string;
  _id: string;
  name: string;
  email: string;
  upiId: string;
  createdAt?: string;
}

export interface GroupMember {
  userId: string;
  name: string;
  upiId: string;
}

export type GroupStatus = 'active' | 'closed';

export interface Group {
  _id: string;
  title: string;
  inviteCode: string;
  createdBy: string;
  members: GroupMember[];
  status: GroupStatus;
  closedAt?: string | null;
  closedBy?: string | null;
  closedByName?: string;
  createdAt: string;
  totalSpent?: number;
  expenseCount?: number;
}

export interface ExpenseSplit {
  userId: string;
  owedAmount: number;
}

export interface ExpensePayer {
  _id: string;
  name: string;
  upiId?: string;
}

export interface Expense {
  _id: string;
  groupId: string;
  title: string;
  amount: number;
  paidBy: ExpensePayer | string;
  splitBetween: ExpenseSplit[];
  createdAt: string;
}

export interface MemberBalance {
  userId: string;
  name: string;
  upiId: string;
  totalPaid: number;
  totalOwed: number;
  settlementPaid: number;
  settlementReceived: number;
  netBalance: number;
}

export interface SettlementTransaction {
  fromId: string;
  fromName: string;
  toId: string;
  toName: string;
  toUpi: string;
  amount: number;
}

export interface SettlementPayment {
  _id: string;
  groupId: string;
  fromId: string;
  fromName: string;
  toId: string;
  toName: string;
  toUpi: string;
  amount: number;
  recordedBy: string;
  recordedByName: string;
  paidAt: string;
}

export interface SettlementsResponse {
  groupId: string;
  groupTitle: string;
  status: GroupStatus;
  closedAt: string | null;
  closedByName: string;
  totalSpent: number;
  totalSettled: number;
  balances: MemberBalance[];
  transactions: SettlementTransaction[];
  payments: SettlementPayment[];
}

export interface SavingsCompletedDay {
  day: number;
  amount: number;
  savedAt: string;
}

export interface SavingsChallenge {
  goalName: string;
  startDate: string;
  startAmount: number;
  dailyStep: number;
  reverseOrder: boolean;
  completedDays: SavingsCompletedDay[];
  totalGoal: number;
  savedSoFar: number;
  daysCompleted: number;
  currentStreak: number;
  longestStreak: number;
  updatedAt: string | null;
}

export interface AppNotification {
  _id: string;
  groupId: string;
  groupTitle: string;
  type:
    | 'EXPENSE_ADDED'
    | 'EXPENSE_DELETED'
    | 'PAYMENT_CONFIRMED'
    | 'PAYMENT_UNDONE'
    | 'MEMBER_JOINED'
    | 'TRIP_CLOSED'
    | 'GROUP_INVITE'
    | 'SAVINGS_REMINDER'
    | 'SETTLEMENT_NUDGE'
    | 'DAILY_PULSE_REMINDER';
  title: string;
  body: string;
  url: string;
  inviteId?: string | null;
  isRead: boolean;
  createdAt: string;
}

export interface PastFriend {
  userId: string;
  name: string;
  upiId: string;
  sharedGroupCount: number;
}

export interface GroupInvite {
  _id: string;
  groupId: string;
  groupTitle: string;
  invitedBy: string;
  invitedByName: string;
  invitedUserId: string;
  status: 'PENDING' | 'ACCEPTED' | 'DECLINED';
  createdAt: string;
  respondedAt?: string | null;
}

export interface GroupUpdatedEvent {
  groupId: string;
  groupTitle: string;
  type: AppNotification['type'] | 'TALLY_UPDATED';
  actorId: string;
  timestamp: string;
}

export type PersonalExpenseCategory =
  | 'tea'
  | 'food'
  | 'travel'
  | 'groceries'
  | 'shopping'
  | 'other';

export interface PersonalExpense {
  _id: string;
  title: string;
  category: PersonalExpenseCategory;
  amount: number;
  dateKey: string;
  createdAt: string;
}

export interface PocketMetrics {
  dateKey: string;
  monthKey: string;
  daysInMonth: number;
  daysRemainingInMonth: number;
  monthlyBudget: number;
  monthSpent: number;
  remainingMonthBudget: number;
  baseDailyAllowance: number;
  dailyAllowanceToday: number;
  rolloverBonus: number;
  todaySpent: number;
  remainingToday: number;
  yesterdaySpent: number;
  thisWeekSpent: number;
  lastWeekSpent: number;
  todayExpenses: PersonalExpense[];
  recentExpenses: PersonalExpense[];
}

export interface StreakDay {
  dateKey: string;
  mode: 'logged_all' | 'no_spend' | 'freeze' | null;
  isToday: boolean;
}

export interface StreakState {
  currentStreak: number;
  storedStreak: number;
  longestStreak: number;
  lastCheckInDate: string;
  checkedInToday: boolean;
  canUseFreeze: boolean;
  isBrokenYesterday: boolean;
  freezesRemaining: number;
  last7Days: StreakDay[];
}

export interface SquadStreakMember {
  userId: string;
  name: string;
  isMe: boolean;
  currentStreak: number;
  longestStreak: number;
  checkedInToday: boolean;
}

export interface JarDeposit {
  _id: string;
  type: 'skip' | 'roundup' | 'mystery' | 'custom';
  label: string;
  amount: number;
  createdAt: string;
}

export interface GoalJar {
  _id: string;
  title: string;
  targetAmount: number;
  savedAmount: number;
  skipPresetTitle: string;
  skipPresetAmount: number;
  recentDeposits: JarDeposit[];
}

export interface DailyMystery {
  dateKey: string;
  amount: number;
  claimed: boolean;
}

export interface DailyPollOption {
  id: string;
  label: string;
  votes: number;
  percent: number;
}

export interface DailyPoll {
  dateKey: string;
  question: string;
  tipTitle: string;
  tipBody: string;
  totalVotes: number;
  userSelectedOptionId: string | null;
  options: DailyPollOption[];
}

export interface KarmaPendingOwe {
  groupId: string;
  groupTitle: string;
  toId: string;
  toName: string;
  toUpi: string;
  amount: number;
}

export interface KarmaPendingReceive {
  groupId: string;
  groupTitle: string;
  fromId: string;
  fromName: string;
  amount: number;
}

export interface KarmaState {
  score: number;
  tier: string;
  badge: string;
  youOweTotal: number;
  youGetBackTotal: number;
  pendingOweTransactions: KarmaPendingOwe[];
  pendingReceiveTransactions: KarmaPendingReceive[];
  settledPaymentsCount: number;
  closedTripsCount: number;
  activeTripsCount: number;
}

export interface DailyHubResponse {
  istDate: string;
  pocket: PocketMetrics;
  streak: StreakState;
  squadLeaderboard: SquadStreakMember[];
  goalJars: GoalJar[];
  dailyMystery: DailyMystery;
  poll: DailyPoll;
  karma: KarmaState;
}

export interface TallyMemberCount {
  userId: string;
  userName: string;
  netCount: number;
}

export interface TallyLog {
  _id: string;
  userId: string;
  userName: string;
  delta: 1 | -1;
  createdAt: string;
}

export interface TallyItem {
  _id: string;
  groupId: string;
  title: string;
  unitPrice: number;
  count: number;
  estimatedTotal: number;
  memberCounts: TallyMemberCount[];
  recentLogs: TallyLog[];
  updatedAt: string;
}
