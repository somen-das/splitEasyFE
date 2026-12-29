import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import { SiteHeader } from '@/components/SiteHeader';
import { SiteFooter } from '@/components/SiteFooter';
import { SavingsChallengeCalculator } from '@/components/calculators/SavingsChallengeCalculator';

export const metadata: Metadata = {
  title: '365-Day Savings Challenge Calculator & Tracker (India ₹) — SplitEasy',
  description:
    'Free 365-day money savings challenge calculator and interactive daily tracker. Build ₹66,795+ in one year with classic, fixed, reverse, or custom goals.',
};

export default function SavingsChallengePage() {
  return (
    <div className="flex min-h-dvh flex-col bg-slate-50">
      <SiteHeader />

      <main className="flex-1">
        <section className="bg-gradient-to-br from-emerald-600 to-teal-700 px-4 py-10 text-white sm:px-6">
          <div className="mx-auto max-w-5xl">
            <Link
              href="/calculators"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-100 hover:text-white"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              All Calculators
            </Link>
            <h1 className="mt-3 text-3xl font-extrabold tracking-tight sm:text-4xl">
              365-Day Savings Challenge Calculator
            </h1>
            <p className="mt-2 max-w-2xl text-sm text-emerald-50/95 sm:text-base">
              Turn small daily habits into a travel or emergency fund—save ₹66,795 in a year with
              the classic ₹1 ladder or customize your own target.
            </p>
          </div>
        </section>

        <section className="mx-auto max-w-5xl space-y-10 px-4 py-10 sm:px-6">
          <SavingsChallengeCalculator />

          <article className="space-y-3 rounded-3xl border border-slate-200/80 bg-white p-6 text-sm leading-relaxed text-slate-600 shadow-sm sm:p-8">
            <h2 className="text-xl font-extrabold text-slate-900">
              How the classic 365-day savings math works
            </h2>
            <p>
              Setting aside ₹1 on Day 1, ₹2 on Day 2, and increasing by ₹1 every day adds up using
              the arithmetic sum formula 365 × 366 ÷ 2 = ₹66,795. Prefer consistent monthly cash
              flow? Switch to &quot;Fixed ₹100&quot; or toggle Reverse Order to save larger amounts
              at the start of the challenge. Read our full{' '}
              <Link
                href="/guides/365-day-savings-challenge-guide-india"
                className="font-semibold text-emerald-700 underline"
              >
                365-Day Savings Challenge Guide
              </Link>
              .
            </p>
          </article>
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}
