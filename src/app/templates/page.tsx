import type { Metadata } from 'next';
import React, { Suspense } from 'react';
import { Loader2 } from 'lucide-react';
import { SiteHeader } from '@/components/SiteHeader';
import { SiteFooter } from '@/components/SiteFooter';
import { TemplatesClient } from '@/components/TemplatesClient';
import { BUDGET_TEMPLATES } from '@/data/templates';

export const metadata: Metadata = {
  title: 'Ready-to-Use Trip & Flat Budget Templates — SplitEasy',
  description:
    'Copy pre-made budget templates for Goa trips, bachelor flats, birthday parties, Manali road trips, Digha getaways, and office lunches into SplitEasy in one click.',
};

export default function TemplatesPage() {
  return (
    <div className="flex min-h-dvh flex-col bg-slate-50">
      <SiteHeader />

      <main className="flex-1">
        <section className="bg-gradient-to-br from-emerald-600 to-teal-700 px-4 py-14 text-white sm:px-6">
          <div className="mx-auto max-w-5xl">
            <p className="text-xs font-bold uppercase tracking-wider text-emerald-100">
              Ready-to-Use Templates
            </p>
            <h1 className="mt-2 text-3xl font-extrabold tracking-tight sm:text-4xl">
              Trip, Flat &amp; Event Budget Templates
            </h1>
            <p className="mt-3 max-w-2xl text-sm leading-relaxed text-emerald-50/95 sm:text-base">
              Skip starting from a blank page. Preview realistic INR budgets and click{' '}
              <strong>Use This Template</strong> to launch a ready-to-share SplitEasy group in one
              step.
            </p>
          </div>
        </section>

        <section className="mx-auto max-w-5xl px-4 py-12 sm:px-6">
          <Suspense
            fallback={
              <div className="flex items-center justify-center py-12">
                <Loader2 className="h-6 w-6 animate-spin text-emerald-600" />
              </div>
            }
          >
            <TemplatesClient templates={BUDGET_TEMPLATES} />
          </Suspense>
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}
