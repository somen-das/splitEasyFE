import type { Metadata } from 'next';
import Link from 'next/link';
import {
  ArrowDown,
  ArrowRight,
  Calculator,
  CheckCircle2,
  Lock,
  Receipt,
  Share2,
  ShieldCheck,
  Smartphone,
  Sparkles,
  Users,
} from 'lucide-react';
import { SiteHeader } from '@/components/SiteHeader';
import { SiteFooter } from '@/components/SiteFooter';

export const metadata: Metadata = {
  title: 'How SplitEasy Works — Visual Step-by-Step Guide',
  description:
    'See how SplitEasy works from creating a group and logging bills to simplifying debts, settling via UPI, receiver confirmation, and closing a trip into read-only history.',
};

const WORKFLOW_STEPS = [
  {
    number: '1',
    icon: Users,
    title: 'Create a group or pick a template',
    description:
      'Start a group for your trip, apartment, dinner, or event in seconds—or launch directly from a pre-made template with realistic INR budget items.',
    badge: 'Takes 10 seconds',
  },
  {
    number: '2',
    icon: Share2,
    title: 'Invite friends with one short code or link',
    description:
      'Every group gets a unique 7-character invite code and link (/join/CODE). Share it on WhatsApp so friends join automatically after signing in.',
    badge: 'No app-store friction',
  },
  {
    number: '3',
    icon: Receipt,
    title: 'Log shared expenses as you spend',
    description:
      'Tap the floating + button to enter title, amount, who paid, and select who shared the bill using individual checkboxes or Select All.',
    badge: 'Exact paise math',
  },
  {
    number: '4',
    icon: Sparkles,
    title: 'Auto-simplify debts into minimum transfers',
    description:
      'SplitEasy computes each member’s net balance and runs Greedy Debt Simplification to reduce tangled IOUs into the fewest possible payments.',
    badge: 'At most N − 1 transfers',
  },
  {
    number: '5',
    icon: Smartphone,
    title: 'Pay via UPI & receiver confirms receipt',
    description:
      'Senders tap "Pay via UPI" to open their UPI app pre-filled with receiver ID and exact amount. Only the receiver can click "Mark as Paid (Received)" after verifying funds arrived.',
    badge: 'Anti-fraud verified',
  },
  {
    number: '6',
    icon: Lock,
    title: 'Trip creator closes into permanent history',
    description:
      'Once all pending payments hit ₹0, only the trip creator can close the trip. Closed trips move to Trip History as permanent read-only records.',
    badge: 'Tamper-proof archive',
  },
];

export default function HowItWorksPage() {
  return (
    <div className="flex min-h-dvh flex-col bg-slate-50">
      <SiteHeader />

      <main className="flex-1">
        <section className="bg-gradient-to-br from-emerald-600 to-teal-700 px-4 py-14 text-white sm:px-6">
          <div className="mx-auto max-w-4xl">
            <p className="text-xs font-bold uppercase tracking-wider text-emerald-100">
              Visual Walkthrough
            </p>
            <h1 className="mt-2 text-3xl font-extrabold tracking-tight sm:text-4xl">
              How SplitEasy Works
            </h1>
            <p className="mt-3 max-w-2xl text-sm leading-relaxed text-emerald-50/95 sm:text-base">
              Six clear steps from creating your group to locking every paid receipt inside
              tamper-proof trip history.
            </p>
          </div>
        </section>

        <section className="mx-auto max-w-4xl px-4 py-12 sm:px-6">
          {/* Visual Vertical Flow */}
          <div className="space-y-3">
            {WORKFLOW_STEPS.map((step, idx) => {
              const Icon = step.icon;
              return (
                <div key={step.number}>
                  <div className="flex flex-col gap-4 rounded-3xl border border-slate-200/80 bg-white p-6 shadow-sm sm:flex-row sm:items-start">
                    <div className="flex shrink-0 items-center gap-3 sm:flex-col sm:items-center sm:gap-1.5">
                      <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-emerald-600 to-teal-600 text-white shadow-sm">
                        <Icon className="h-6 w-6" />
                      </div>
                      <span className="text-[11px] font-extrabold uppercase tracking-wider text-emerald-700">
                        Step {step.number}
                      </span>
                    </div>

                    <div className="flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <h2 className="text-lg font-extrabold text-slate-900">{step.title}</h2>
                        <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-bold text-emerald-800">
                          {step.badge}
                        </span>
                      </div>
                      <p className="mt-2 text-sm leading-relaxed text-slate-600">
                        {step.description}
                      </p>
                    </div>
                  </div>

                  {idx < WORKFLOW_STEPS.length - 1 && (
                    <div className="flex justify-center py-1 text-emerald-400">
                      <ArrowDown className="h-5 w-5" />
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {/* Built-in Safeguards Callout */}
          <section className="mt-12 rounded-3xl border border-emerald-200 bg-emerald-50/70 p-6 sm:p-8">
            <div className="flex items-center gap-2.5">
              <ShieldCheck className="h-6 w-6 text-emerald-700" />
              <h2 className="text-xl font-extrabold text-slate-900">Built-in Trust &amp; Safety</h2>
            </div>

            <div className="mt-4 grid grid-cols-1 gap-3 text-sm text-slate-700 sm:grid-cols-2">
              {[
                'Email OTP verification for register, password reset, OTP login & profile edits',
                'Only the receiver can mark a payment as paid (prevents unpaid fraud)',
                'Only the trip creator can close a settled trip',
                'Closed trips are permanently read-only—no edits or deletions allowed',
              ].map((line) => (
                <div
                  key={line}
                  className="flex items-start gap-2.5 rounded-2xl bg-white p-3.5 shadow-sm"
                >
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                  <span>{line}</span>
                </div>
              ))}
            </div>
          </section>

          {/* Bottom CTAs */}
          <div className="mt-10 flex flex-wrap justify-center gap-3">
            <Link
              href="/login"
              className="inline-flex items-center gap-2 rounded-2xl bg-gradient-to-r from-emerald-600 to-teal-600 px-6 py-3.5 text-sm font-bold text-white shadow-md shadow-emerald-600/20 transition hover:from-emerald-700 hover:to-teal-700"
            >
              Start Your First Group
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              href="/calculators"
              className="inline-flex items-center gap-2 rounded-2xl border border-emerald-200 bg-white px-6 py-3.5 text-sm font-bold text-emerald-800 transition hover:bg-emerald-50"
            >
              <Calculator className="h-4 w-4" />
              Try Free Calculators
            </Link>
          </div>
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}
