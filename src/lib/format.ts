import type { SettlementTransaction } from '@/types';

const inrWhole = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  minimumFractionDigits: 0,
  maximumFractionDigits: 0,
});

const inrDecimal = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

export function formatINR(amount: number): string {
  const safe = Number.isFinite(amount) ? amount : 0;
  const rounded = Math.round(safe * 100) / 100;
  return Number.isInteger(rounded) ? inrWhole.format(rounded) : inrDecimal.format(rounded);
}

export function buildUpiLink(params: {
  toUpi: string;
  amount: number;
  toName?: string;
  note?: string;
}): string {
  const cleanUpi = params.toUpi.trim();
  const encodedUpi = encodeURIComponent(cleanUpi).replace(/%40/g, '@');
  const formattedAmount = (Math.round(params.amount * 100) / 100).toFixed(2);
  let url = `upi://pay?pa=${encodedUpi}&am=${formattedAmount}&cu=INR`;
  if (params.toName) {
    url += `&pn=${encodeURIComponent(params.toName.trim())}`;
  }
  if (params.note) {
    url += `&tn=${encodeURIComponent(params.note.trim().slice(0, 50))}`;
  }
  return url;
}

export function buildWhatsAppSummary(params: {
  groupTitle: string;
  totalSpent: number;
  transactions: SettlementTransaction[];
  inviteUrl?: string;
  isClosed?: boolean;
}): string {
  const { groupTitle, totalSpent, transactions, inviteUrl, isClosed } = params;
  const lines: string[] = [
    `*SplitEasy — ${groupTitle}*${isClosed ? ' (Closed)' : ''}`,
    `Total Spent: ${formatINR(totalSpent)}`,
    '',
  ];

  if (transactions.length === 0) {
    lines.push(
      isClosed
        ? 'Trip closed — all payments are completed and settled!'
        : 'All settled up! No pending payments.'
    );
  } else {
    lines.push('*Settlement Plan:*');
    transactions.forEach((tx, index) => {
      const upiPart = tx.toUpi ? ` (UPI: ${tx.toUpi})` : '';
      lines.push(
        `${index + 1}. ${tx.fromName} pays ${tx.toName} *${formatINR(tx.amount)}*${upiPart}`
      );
    });
  }

  if (inviteUrl && !isClosed) {
    lines.push('');
    lines.push(`View or add expenses: ${inviteUrl}`);
  }

  return lines.join('\n');
}

export function getInitials(name: string): string {
  const parts = name
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (parts.length === 0) return '?';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

const AVATAR_STYLES = [
  'bg-emerald-100 text-emerald-800 border-emerald-200',
  'bg-teal-100 text-teal-800 border-teal-200',
  'bg-cyan-100 text-cyan-800 border-cyan-200',
  'bg-amber-100 text-amber-800 border-amber-200',
  'bg-indigo-100 text-indigo-800 border-indigo-200',
  'bg-rose-100 text-rose-800 border-rose-200',
  'bg-violet-100 text-violet-800 border-violet-200',
  'bg-sky-100 text-sky-800 border-sky-200',
];

export function getAvatarColor(seed: string): string {
  let hash = 0;
  for (let i = 0; i < seed.length; i += 1) {
    hash = (hash * 31 + seed.charCodeAt(i)) >>> 0;
  }
  return AVATAR_STYLES[hash % AVATAR_STYLES.length];
}

export function formatRelativeDate(isoString: string): string {
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return '';

  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffMins = Math.floor(diffMs / 60000);
  if (diffMins < 1) return 'Just now';
  if (diffMins < 60) return `${diffMins}m ago`;

  const diffHours = Math.floor(diffMins / 60);
  if (diffHours < 24 && date.getDate() === now.getDate()) {
    return `${diffHours}h ago`;
  }

  return date.toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: date.getFullYear() !== now.getFullYear() ? 'numeric' : undefined,
  });
}

export function extractInviteCode(input: string): string {
  const trimmed = input.trim();
  const joinMatch = trimmed.match(/\/join\/([A-Za-z0-9_-]+)/i);
  if (joinMatch?.[1]) {
    return joinMatch[1].toUpperCase();
  }
  return trimmed.replace(/[^A-Za-z0-9]/g, '').toUpperCase();
}
