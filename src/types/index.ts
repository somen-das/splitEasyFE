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
    | 'SAVINGS_REMINDER';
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
  type: AppNotification['type'];
  actorId: string;
  timestamp: string;
}
