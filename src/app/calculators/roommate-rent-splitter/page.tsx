import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import { SiteHeader } from '@/components/SiteHeader';
import { SiteFooter } from '@/components/SiteFooter';
import { RoommateRentCalculator } from '@/components/calculators/RoommateRentCalculator';

export const metadata: Metadata = {
  title: 'Roommate Rent & Utility Splitter Calculator (Equal or Room Size) — SplitEasy',
  description:
    'Split flat rent, electricity, WiFi, maid, and water bills equally or proportionally by room square footage. Free calculator with WhatsApp export.',
};

export default function RoommateRentSplitterPage() {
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
              Roommate Rent &amp; Utility Splitter
            </h1>
            <p className="mt-2 max-w-2xl text-sm text-emerald-50/95 sm:text-base">
              Divide house rent equally or fairly by bedroom sq.ft. while keeping WiFi, electricity,
              and maid costs shared evenly.
            </p>
          </div>
        </section>

        <section className="mx-auto max-w-5xl space-y-10 px-4 py-10 sm:px-6">
          <RoommateRentCalculator />

          <article className="space-y-3 rounded-3xl border border-slate-200/80 bg-white p-6 text-sm leading-relaxed text-slate-600 shadow-sm sm:p-8">
            <h2 className="text-xl font-extrabold text-slate-900">
              Equal split vs room-size rent splitting
            </h2>
            <p>
              When bedrooms are similar in size, splitting rent equally is simplest. When one room
              is a spacious master bedroom with an attached bathroom and balcony, proportional rent
              splitting based on private room square footage keeps monthly payments fair for
              everyone. Common utilities like broadband, water jars, and cleaning maid salaries
              typically stay split equally.
            </p>
            <p>
              Learn more in our guides on{' '}
              <Link
                href="/guides/how-to-manage-flatmate-bills-rent-wifi-electricity"
                className="font-semibold text-emerald-700 underline"
              >
                managing monthly flatmate bills
              </Link>{' '}
              and{' '}
              <Link
                href="/guides/equal-vs-unequal-splitting-fair-roommate-rent-formula"
                className="font-semibold text-emerald-700 underline"
              >
                fair roommate rent formulas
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
