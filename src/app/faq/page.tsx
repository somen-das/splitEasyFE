import type { Metadata } from 'next';
import Link from 'next/link';
import { SiteHeader } from '@/components/SiteHeader';
import { SiteFooter } from '@/components/SiteFooter';
import { FaqAccordion, type FaqGroup } from '@/components/FaqAccordion';

export const metadata: Metadata = {
  title: 'FAQ — Frequently Asked Questions — SplitEasy',
  description:
    'Answers about how SplitEasy works, UPI payment deep links, Email OTP verification, anti-fraud protections, closed trip history, free calculators, and data safety.',
};

const FAQ_GROUPS: FaqGroup[] = [
  {
    category: 'Getting Started & How SplitEasy Works',
    items: [
      {
        q: 'Is SplitEasy free to use?',
        a: 'Yes. Creating groups, adding expenses, simplifying balances, generating UPI deep links, and using all four public calculators and templates are completely free.',
      },
      {
        q: 'How do friends join my group?',
        a: 'When you create a group, SplitEasy generates a unique 7-character invite code and shareable link (/join/CODE). Send that link on WhatsApp—once a friend logs in or registers, they automatically join the group.',
      },
      {
        q: 'How does SplitEasy split bills that do not divide evenly?',
        a: 'All split math runs in integer paise (INR × 100). For example, ₹100 split 3 ways becomes ₹33.34, ₹33.33, and ₹33.33 so totals always add up exactly to ₹100.00.',
      },
      {
        q: 'Can I install SplitEasy on Android or iPhone?',
        a: 'Yes. SplitEasy is a Progressive Web App (PWA). Open it in Chrome (Android) or Safari (iOS) and choose "Add to Home Screen" from the browser menu for an app-like experience.',
      },
    ],
  },
  {
    category: 'Payments, UPI Links & Anti-Fraud Protection',
    items: [
      {
        q: 'How does the "Pay via UPI" link work?',
        a: 'When a member saves their UPI ID in their profile, SplitEasy builds a standard upi://pay deep link pre-filled with the receiver’s UPI ID, exact rupee amount, and note. Tapping it opens GPay, PhonePe, Paytm, or another installed UPI app directly on your phone.',
      },
      {
        q: 'Does SplitEasy hold my money or see my UPI PIN?',
        a: 'Never. SplitEasy is an expense tracker and calculator, not a payment gateway. All money moves directly from sender to receiver inside their own bank-backed UPI apps.',
      },
      {
        q: 'Why can’t the sender click "Mark as Paid"?',
        a: 'To prevent unpaid fraud or accidental false marks, only the person receiving the money can click "Mark as Paid (Received)" after confirming the funds arrived in their account.',
      },
      {
        q: 'Who can close a trip and what happens afterward?',
        a: 'Only the trip creator can close a trip, and only after every single pending payment is confirmed received. Once closed, the group moves into read-only Trip History—nobody can add, edit, or delete expenses, payments, or members.',
      },
    ],
  },
  {
    category: 'Account Security, OTP & Data Safety',
    items: [
      {
        q: 'Why does SplitEasy require Email OTP verification?',
        a: 'Email OTP protects accounts against fake sign-ups and unauthorized changes. OTP verification is required during registration, password resets, optional passwordless OTP login, and any profile edit (such as changing your UPI ID).',
      },
      {
        q: 'How are passwords and sessions protected?',
        a: 'Passwords are stored exclusively as salted bcrypt hashes—never in plain text. One-time OTP codes are also hashed with a 5-minute expiration, 60-second resend cooldown, and 5-attempt lockout. Protected routes require signed JWT tokens.',
      },
      {
        q: 'Do I need an account to use the calculators or read guides?',
        a: 'No. The Trip Budget Splitter, Roommate Rent Splitter, Restaurant Bill & Tip Splitter, 365-Day Savings Challenge Calculator, Guides, and Templates preview are completely public with no login required.',
      },
    ],
  },
];

export default function FaqPage() {
  return (
    <div className="flex min-h-dvh flex-col bg-slate-50">
      <SiteHeader />

      <main className="flex-1">
        <section className="bg-gradient-to-br from-emerald-600 to-teal-700 px-4 py-14 text-white sm:px-6">
          <div className="mx-auto max-w-4xl">
            <p className="text-xs font-bold uppercase tracking-wider text-emerald-100">Help Center</p>
            <h1 className="mt-2 text-3xl font-extrabold tracking-tight sm:text-4xl">
              Frequently Asked Questions
            </h1>
            <p className="mt-3 max-w-2xl text-sm leading-relaxed text-emerald-50/95 sm:text-base">
              Everything you need to know about how SplitEasy tracks bills, protects your account
              with Email OTP, handles UPI links, and locks completed trips into history.
            </p>
          </div>
        </section>

        <section className="mx-auto max-w-4xl space-y-10 px-4 py-12 sm:px-6">
          <FaqAccordion groups={FAQ_GROUPS} />

          <div className="rounded-3xl border border-emerald-100 bg-emerald-50/70 p-6 text-center">
            <h2 className="text-lg font-extrabold text-slate-900">Still have a question?</h2>
            <p className="mt-1 text-sm text-slate-600">
              Reach out anytime and our team will reply within 1–2 business days.
            </p>
            <div className="mt-4 flex flex-wrap justify-center gap-3">
              <Link
                href="/contact"
                className="rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-bold text-white transition hover:bg-emerald-700"
              >
                Contact Support
              </Link>
              <Link
                href="/how-it-works"
                className="rounded-xl border border-emerald-200 bg-white px-5 py-2.5 text-sm font-semibold text-emerald-800 transition hover:bg-emerald-50"
              >
                See How It Works
              </Link>
            </div>
          </div>
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}
