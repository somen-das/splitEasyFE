import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import { SiteHeader } from '@/components/SiteHeader';
import { SiteFooter } from '@/components/SiteFooter';
import { RestaurantBillCalculator } from '@/components/calculators/RestaurantBillCalculator';

export const metadata: Metadata = {
  title: 'Restaurant Bill & Tip Splitter Calculator (With GST) — SplitEasy',
  description:
    'Free Restaurant Bill Splitter calculator for India. Combine food subtotal, GST (5%, 12%, 18%), and voluntary tip to get instant per-head amount.',
};

export default function RestaurantBillSplitterPage() {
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
              Restaurant Bill &amp; Tip Splitter
            </h1>
            <p className="mt-2 max-w-2xl text-sm text-emerald-50/95 sm:text-base">
              Calculate food + GST + tip instantly and share the exact per-head amount at the table.
            </p>
          </div>
        </section>

        <section className="mx-auto max-w-5xl space-y-10 px-4 py-10 sm:px-6">
          <RestaurantBillCalculator />

          <article className="space-y-3 rounded-3xl border border-slate-200/80 bg-white p-6 text-sm leading-relaxed text-slate-600 shadow-sm sm:p-8">
            <h2 className="text-xl font-extrabold text-slate-900">
              Quick GST &amp; tip reminder for Indian restaurants
            </h2>
            <p>
              Most standalone restaurants and cafes charge 5% GST (2.5% CGST + 2.5% SGST). Restaurants
              inside specified hotel premises may apply 18% GST. A restaurant &quot;service
              charge&quot; is separate from government GST and is voluntary—always verify the
              printed bill before tipping twice. Read the full breakdown in our{' '}
              <Link
                href="/guides/restaurant-bill-gst-service-charge-splitting-guide-india"
                className="font-semibold text-emerald-700 underline"
              >
                Restaurant Bill &amp; GST Splitting Guide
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
