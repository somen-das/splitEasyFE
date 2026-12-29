import type { Metadata } from 'next';
import { SiteHeader } from '@/components/SiteHeader';
import { SiteFooter } from '@/components/SiteFooter';
import { GuidesIndexClient } from '@/components/GuidesIndexClient';
import { GUIDE_ARTICLES, GUIDE_CATEGORIES } from '@/data/guides';

export const metadata: Metadata = {
  title: 'Guides & Blog: Group Trip Budgets, Roommate Bills & UPI — SplitEasy',
  description:
    'Practical guides on splitting group trip costs, managing flatmate rent and utilities, Goa/Digha/Manali budgets, restaurant GST, and debt simplification math.',
};

export default function GuidesPage() {
  return (
    <div className="flex min-h-dvh flex-col bg-slate-50">
      <SiteHeader />

      <main className="flex-1">
        <section className="bg-gradient-to-br from-emerald-600 to-teal-700 px-4 py-14 text-white sm:px-6">
          <div className="mx-auto max-w-5xl">
            <p className="text-xs font-bold uppercase tracking-wider text-emerald-100">
              Guides &amp; Blog · {GUIDE_ARTICLES.length} Articles
            </p>
            <h1 className="mt-2 text-3xl font-extrabold tracking-tight sm:text-4xl">
              Practical Guides for Shared Money
            </h1>
            <p className="mt-3 max-w-2xl text-sm leading-relaxed text-emerald-50/95 sm:text-base">
              Real-world trip budgets for Indian destinations, fair roommate splitting rules,
              restaurant GST explainers, and simple breakdowns of how debt simplification works.
            </p>
          </div>
        </section>

        <section className="mx-auto max-w-5xl px-4 py-12 sm:px-6">
          <GuidesIndexClient articles={GUIDE_ARTICLES} categories={GUIDE_CATEGORIES} />
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}
