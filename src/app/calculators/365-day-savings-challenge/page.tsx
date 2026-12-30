import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import { SiteHeader } from '@/components/SiteHeader';
import { SiteFooter } from '@/components/SiteFooter';
import { SavingsAccessGuard } from '@/components/calculators/SavingsAccessGuard';

export const metadata: Metadata = {
  title: '365-Day Savings Tracker — SplitEasy',
  description: 'Private 365-day personal savings tracker.',
  robots: {
    index: false,
    follow: false,
  },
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
              365-Day Savings Challenge Tracker
            </h1>
            <p className="mt-2 max-w-2xl text-sm text-emerald-50/95 sm:text-base">
              Personal cloud-synced daily savings tracker.
            </p>
          </div>
        </section>

        <section className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
          <SavingsAccessGuard />
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}
