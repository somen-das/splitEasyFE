import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowRight, Calculator, Lock, ShieldCheck, Smartphone } from 'lucide-react';
import { SiteHeader } from '@/components/SiteHeader';
import { SiteFooter } from '@/components/SiteFooter';

export const metadata: Metadata = {
  title: 'About Us — SplitEasy',
  description:
    'Learn why SplitEasy was created, how our debt simplification algorithm keeps group bills fair, and how we protect your privacy.',
};

const PRINCIPLES = [
  {
    icon: Calculator,
    title: 'Transparent Math',
    body: 'Every split is computed in exact integer paise so rounding never creates missing money. Balances and settlement plans are always traceable to individual expenses.',
  },
  {
    icon: Smartphone,
    title: 'Built for Everyday Mobile Use',
    body: 'Designed as a lightweight Progressive Web App with clean touch targets, fast loading, WhatsApp summary sharing, and direct UPI deep links.',
  },
  {
    icon: Lock,
    title: 'Immutable Trip History',
    body: 'When all payments for a group are done, the trip can be closed permanently into read-only history so every member retains a trustworthy record.',
  },
  {
    icon: ShieldCheck,
    title: 'Privacy & Security First',
    body: 'Passwords are hashed using bcrypt, sessions are protected with JWT authentication, and we never ask for banking credentials, card details, or UPI PINs.',
  },
];

export default function AboutPage() {
  return (
    <div className="flex min-h-dvh flex-col bg-slate-50">
      <SiteHeader />

      <main className="flex-1">
        <section className="bg-gradient-to-br from-emerald-600 to-teal-700 px-4 py-14 text-white sm:px-6">
          <div className="mx-auto max-w-4xl">
            <p className="text-xs font-bold uppercase tracking-wider text-emerald-100">About Us</p>
            <h1 className="mt-2 text-3xl font-extrabold tracking-tight sm:text-4xl">
              Making shared expenses simple, fair, and stress-free.
            </h1>
            <p className="mt-4 max-w-2xl text-base leading-relaxed text-emerald-50/95">
              SplitEasy is a mobile-first web app created to remove the confusion and awkward
              reminders from splitting bills with friends, roommates, classmates, and travel groups.
            </p>
          </div>
        </section>

        <section className="mx-auto max-w-4xl space-y-10 px-4 py-12 sm:px-6">
          <article className="space-y-4 rounded-3xl border border-slate-200/80 bg-white p-6 shadow-sm sm:p-8">
            <h2 className="text-xl font-extrabold text-slate-900">Why we built SplitEasy</h2>
            <p className="text-sm leading-relaxed text-slate-600 sm:text-base">
              Anyone who has planned a weekend trip or shared a flat knows how quickly small
              receipts add up—hotel bookings, cabs, groceries, fuel, dinners, and tickets.
              Keeping track inside chat threads or spreadsheets often leads to missed entries,
              rounding mismatches, and too many back-and-forth transfers.
            </p>
            <p className="text-sm leading-relaxed text-slate-600 sm:text-base">
              SplitEasy solves that with one focused workflow: invite your group with a short code,
              record bills as they happen, let Greedy Debt Simplification calculate the smallest
              number of transfers, and settle instantly through any UPI app. Once everyone has paid,
              closing the trip locks the record into History so no accidental edits happen later.
            </p>
          </article>

          <section>
            <h2 className="text-xl font-extrabold text-slate-900">What we stand for</h2>
            <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
              {PRINCIPLES.map((item) => {
                const Icon = item.icon;
                return (
                  <article
                    key={item.title}
                    className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm"
                  >
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700">
                      <Icon className="h-5 w-5" />
                    </div>
                    <h3 className="mt-3 text-base font-bold text-slate-900">{item.title}</h3>
                    <p className="mt-1.5 text-sm leading-relaxed text-slate-600">{item.body}</p>
                  </article>
                );
              })}
            </div>
          </section>

          <article className="space-y-3 rounded-3xl border border-emerald-100 bg-emerald-50/60 p-6 sm:p-8">
            <h2 className="text-lg font-extrabold text-slate-900">How SplitEasy stays free</h2>
            <p className="text-sm leading-relaxed text-slate-700">
              We aim to keep core expense splitting, settlement calculation, and trip history free
              for everyone. To help cover hosting and development costs, public pages of SplitEasy
              may display advertising through third-party networks such as Google AdSense. Read our{' '}
              <Link
                href="/privacy-policy"
                className="font-semibold text-emerald-800 underline hover:text-emerald-900"
              >
                Privacy Policy
              </Link>{' '}
              for full details on cookies and advertising preferences.
            </p>
            <div className="flex flex-wrap gap-3 pt-2">
              <Link
                href="/login"
                className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-bold text-white transition hover:bg-emerald-700"
              >
                Open SplitEasy
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/contact"
                className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-200 bg-white px-5 py-2.5 text-sm font-semibold text-emerald-800 transition hover:bg-emerald-50"
              >
                Contact Our Team
              </Link>
            </div>
          </article>
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}
