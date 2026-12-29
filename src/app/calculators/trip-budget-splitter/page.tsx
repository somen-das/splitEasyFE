import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import { SiteHeader } from '@/components/SiteHeader';
import { SiteFooter } from '@/components/SiteFooter';
import { TripBudgetCalculator } from '@/components/calculators/TripBudgetCalculator';

export const metadata: Metadata = {
  title: 'Trip Budget Splitter Calculator (Per Person Cost) — SplitEasy',
  description:
    'Free Trip Budget Splitter calculator. Enter group size, stay, food, travel, activities, and buffer percentage to find exact per-person and daily trip cost.',
};

export default function TripBudgetSplitterPage() {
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
              Trip Budget Splitter Calculator
            </h1>
            <p className="mt-2 max-w-2xl text-sm text-emerald-50/95 sm:text-base">
              Estimate your exact per-person and per-day trip cost before booking hotels or tickets.
            </p>
          </div>
        </section>

        <section className="mx-auto max-w-5xl space-y-10 px-4 py-10 sm:px-6">
          <TripBudgetCalculator />

          <article className="space-y-3 rounded-3xl border border-slate-200/80 bg-white p-6 text-sm leading-relaxed text-slate-600 shadow-sm sm:p-8">
            <h2 className="text-xl font-extrabold text-slate-900">
              How to estimate a group trip budget accurately
            </h2>
            <p>
              Start with your two biggest fixed costs—accommodation and round-trip transport—then
              layer in realistic daily food expenses, local sightseeing, and a 10% emergency buffer
              for tolls, parking, or last-minute changes. Sharing this estimate upfront helps every
              friend plan cash flow before bookings are locked.
            </p>
            <p>
              Looking for real numbers for popular Indian destinations? Read our{' '}
              <Link
                href="/guides/goa-trip-budget-guide-for-friends"
                className="font-semibold text-emerald-700 underline"
              >
                Goa Trip Budget Guide
              </Link>
              ,{' '}
              <Link
                href="/guides/manali-trip-budget-guide-for-friends"
                className="font-semibold text-emerald-700 underline"
              >
                Manali Trip Budget Guide
              </Link>
              , or copy a ready-made plan from{' '}
              <Link href="/templates" className="font-semibold text-emerald-700 underline">
                Templates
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
