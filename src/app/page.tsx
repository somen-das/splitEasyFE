import type { Metadata } from 'next';
import Link from 'next/link';
import {
  ArrowRight,
  Calculator,
  CheckCircle2,
  Lock,
  MessageCircle,
  ShieldCheck,
  Smartphone,
  Sparkles,
  Users,
} from 'lucide-react';
import { SiteHeader } from '@/components/SiteHeader';
import { SiteFooter } from '@/components/SiteFooter';

export const metadata: Metadata = {
  title: 'SplitEasy — Free Group Expense Splitter & UPI Settlement PWA',
  description:
    'Split trip, flatmate, and dinner bills fairly with automatic debt simplification, one-tap UPI payment links, WhatsApp summaries, and read-only trip history.',
};

const FEATURES = [
  {
    icon: Calculator,
    title: 'Exact Paise-Accurate Splits',
    body: 'Bills are divided evenly using integer paise arithmetic so remainder amounts like ₹100 split 3 ways (₹33.34 + ₹33.33 + ₹33.33) always add up to the exact original total.',
  },
  {
    icon: Sparkles,
    title: 'Greedy Debt Simplification',
    body: 'Instead of everyone paying everyone back separately, SplitEasy matches the largest debtor with the largest creditor to calculate the fewest transfers needed to settle a group.',
  },
  {
    icon: Smartphone,
    title: 'One-Tap UPI Deep Links',
    body: 'Members can save their UPI ID in their profile. On the Settle Up tab, each transfer card opens GPay, PhonePe, Paytm, or any UPI app pre-filled with the exact recipient and amount.',
  },
  {
    icon: MessageCircle,
    title: 'WhatsApp Summary Sharing',
    body: 'Copy a neatly formatted settlement summary or share it directly into your group chat so everyone knows how much was spent and who pays whom without opening a spreadsheet.',
  },
  {
    icon: Lock,
    title: 'Close Trip & Permanent History',
    body: 'Once all payments are completed and marked paid, the trip closes into a read-only History archive. No one can accidentally edit or delete past bills after settling up.',
  },
  {
    icon: Users,
    title: 'Fast Mobile-First PWA',
    body: 'Join any group using a short 7-character invite code or link, add SplitEasy to your phone home screen, and track shared expenses on the go without heavy app-store downloads.',
  },
];

const STEPS = [
  {
    step: '01',
    title: 'Create a group and share the code',
    body: 'Start a group for your road trip, apartment rent, or weekend dinner. Share the invite link or 7-character code so friends join in seconds.',
  },
  {
    step: '02',
    title: 'Log expenses as you spend',
    body: 'Record who paid and pick which members share each bill with Select All or individual checkboxes. Running totals and personal balances update immediately.',
  },
  {
    step: '03',
    title: 'Settle via UPI and close the trip',
    body: 'Review the simplified settlement plan, pay directly through UPI, mark payments as complete, and archive the finished trip into read-only history.',
  },
];

const FAQS = [
  {
    q: 'Is SplitEasy free to use?',
    a: 'Yes. SplitEasy is free for creating groups, tracking shared expenses, simplifying balances, and generating UPI payment links.',
  },
  {
    q: 'Does SplitEasy handle or store my bank or card details?',
    a: 'No. SplitEasy never asks for bank passwords, card numbers, or UPI PINs. When you tap "Pay via UPI", your device opens your chosen UPI app using a standard deep link so the payment happens strictly between you and your bank.',
  },
  {
    q: 'What happens when a trip is closed?',
    a: 'A trip can only be closed once all simplified settlement payments are complete. After closing, the group moves into Trip History as a read-only record—no one can add, edit, or delete expenses, payments, or members.',
  },
  {
    q: 'Can I install SplitEasy on my phone?',
    a: 'Yes. SplitEasy is a Progressive Web App (PWA). On Android Chrome or iOS Safari, open the browser menu and select "Add to Home Screen" for an app-like experience.',
  },
];

export default function HomePage() {
  return (
    <div className="flex min-h-dvh flex-col bg-slate-50">
      <SiteHeader />

      <main className="flex-1">
        {/* Hero */}
        <section className="relative overflow-hidden bg-gradient-to-br from-emerald-600 via-emerald-600 to-teal-700 text-white">
          <div className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-white/10 blur-3xl" />
          <div className="pointer-events-none absolute -bottom-24 -left-16 h-72 w-72 rounded-full bg-teal-300/20 blur-3xl" />

          <div className="relative mx-auto max-w-5xl px-4 py-16 sm:px-6 sm:py-24">
            <div className="max-w-2xl">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-white/25 bg-white/15 px-3 py-1 text-xs font-semibold backdrop-blur">
                <ShieldCheck className="h-3.5 w-3.5 text-emerald-200" />
                Free · Mobile-First · UPI Ready
              </span>

              <h1 className="mt-5 text-3xl font-extrabold tracking-tight sm:text-5xl sm:leading-[1.12]">
                Split group bills fairly. Settle up in fewer transfers.
              </h1>

              <p className="mt-4 text-base leading-relaxed text-emerald-50/95 sm:text-lg">
                SplitEasy keeps track of trips, flatmate costs, and group dinners with automatic
                debt simplification, instant UPI payment links, and locked read-only trip history
                once everyone is settled.
              </p>

              <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
                <Link
                  href="/login"
                  className="inline-flex items-center justify-center gap-2 rounded-2xl bg-white px-6 py-3.5 text-sm font-bold text-emerald-800 shadow-lg shadow-emerald-950/15 transition hover:bg-emerald-50"
                >
                  Start Splitting Free
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  href="/about"
                  className="inline-flex items-center justify-center gap-2 rounded-2xl border border-white/30 bg-white/10 px-6 py-3.5 text-sm font-semibold text-white backdrop-blur transition hover:bg-white/20"
                >
                  How SplitEasy Works
                </Link>
              </div>
            </div>
          </div>
        </section>

        {/* Worked Example Section */}
        <section className="mx-auto max-w-5xl px-4 py-14 sm:px-6">
          <div className="grid grid-cols-1 items-center gap-8 rounded-3xl border border-emerald-100 bg-white p-6 shadow-sm sm:p-8 lg:grid-cols-2">
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-emerald-700">
                Real Example
              </p>
              <h2 className="mt-2 text-2xl font-extrabold tracking-tight text-slate-900">
                See how debt simplification saves extra transfers
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-slate-600">
                Imagine three friends—Alice, Bob, and Charlie—go on a weekend getaway. Alice pays
                ₹900 for dinner split three ways (₹300 each). Later, Bob pays ₹300 for a cab shared
                by Bob and Charlie (₹150 each).
              </p>
              <p className="mt-3 text-sm leading-relaxed text-slate-600">
                Without simplification, Charlie would pay Alice ₹300 and Bob ₹150 while Bob also
                pays Alice ₹300—three separate transfers. SplitEasy nets every balance and reduces
                it to just two clean payments.
              </p>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-slate-50 p-5">
              <div className="flex items-center justify-between border-b border-slate-200 pb-3">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
                  Simplified Settlement Plan
                </span>
                <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-[11px] font-bold text-emerald-800">
                  Total ₹1,200
                </span>
              </div>

              <div className="mt-4 space-y-2.5">
                <div className="flex items-center justify-between rounded-xl bg-white p-3.5 shadow-sm">
                  <div className="text-sm font-bold text-slate-900">
                    Charlie <span className="mx-1 text-emerald-600">&rarr;</span> Alice
                  </div>
                  <span className="text-sm font-extrabold text-emerald-700">₹450</span>
                </div>
                <div className="flex items-center justify-between rounded-xl bg-white p-3.5 shadow-sm">
                  <div className="text-sm font-bold text-slate-900">
                    Bob <span className="mx-1 text-emerald-600">&rarr;</span> Alice
                  </div>
                  <span className="text-sm font-extrabold text-emerald-700">₹150</span>
                </div>
              </div>

              <div className="mt-4 flex items-center gap-2 text-xs font-medium text-emerald-800">
                <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
                Once both payments are marked paid, the trip closes into read-only history.
              </div>
            </div>
          </div>
        </section>

        {/* Features Grid */}
        <section className="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-12">
          <div className="text-center">
            <p className="text-xs font-bold uppercase tracking-wider text-emerald-700">
              Features
            </p>
            <h2 className="mt-2 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
              Everything groups need from first bill to final settlement
            </h2>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {FEATURES.map((feature) => {
              const Icon = feature.icon;
              return (
                <article
                  key={feature.title}
                  className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm"
                >
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700">
                    <Icon className="h-5 w-5" />
                  </div>
                  <h3 className="mt-4 text-base font-bold text-slate-900">{feature.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600">{feature.body}</p>
                </article>
              );
            })}
          </div>
        </section>

        {/* How It Works */}
        <section className="border-y border-emerald-100 bg-white">
          <div className="mx-auto max-w-5xl px-4 py-14 sm:px-6">
            <div className="text-center">
              <p className="text-xs font-bold uppercase tracking-wider text-emerald-700">
                How It Works
              </p>
              <h2 className="mt-2 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
                Three simple steps to stay even
              </h2>
            </div>

            <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-3">
              {STEPS.map((item) => (
                <div
                  key={item.step}
                  className="rounded-2xl border border-emerald-100 bg-emerald-50/40 p-5"
                >
                  <span className="font-mono text-xs font-bold text-emerald-700">
                    STEP {item.step}
                  </span>
                  <h3 className="mt-2 text-base font-bold text-slate-900">{item.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600">{item.body}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* FAQ */}
        <section className="mx-auto max-w-4xl px-4 py-14 sm:px-6">
          <div className="text-center">
            <p className="text-xs font-bold uppercase tracking-wider text-emerald-700">FAQ</p>
            <h2 className="mt-2 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
              Frequently Asked Questions
            </h2>
          </div>

          <div className="mt-8 space-y-4">
            {FAQS.map((item) => (
              <article
                key={item.q}
                className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm"
              >
                <h3 className="text-base font-bold text-slate-900">{item.q}</h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">{item.a}</p>
              </article>
            ))}
          </div>
        </section>

        {/* Free Calculators, Templates & Guides Hub */}
        <section className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
          <div className="text-center">
            <p className="text-xs font-bold uppercase tracking-wider text-emerald-700">
              Explore Free Resources
            </p>
            <h2 className="mt-2 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
              Tools, ready-made templates &amp; practical guides
            </h2>
          </div>

          <div className="mt-8 grid grid-cols-1 gap-5 md:grid-cols-3">
            <Link
              href="/calculators"
              className="group rounded-3xl border border-emerald-100 bg-white p-6 shadow-sm transition hover:border-emerald-300 hover:shadow-md"
            >
              <p className="text-xs font-bold uppercase tracking-wider text-emerald-700">
                No Login Required
              </p>
              <h3 className="mt-2 text-lg font-extrabold text-slate-900 group-hover:text-emerald-800">
                4 Free Bill Calculators
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">
                Trip Budget Splitter, Roommate Rent &amp; Utility Splitter, Restaurant GST &amp; Tip
                Splitter, and 365-Day Savings Challenge Tracker.
              </p>
              <span className="mt-4 inline-flex items-center gap-1 text-sm font-bold text-emerald-700">
                Open Calculators
                <ArrowRight className="h-4 w-4" />
              </span>
            </Link>

            <Link
              href="/templates"
              className="group rounded-3xl border border-emerald-100 bg-white p-6 shadow-sm transition hover:border-emerald-300 hover:shadow-md"
            >
              <p className="text-xs font-bold uppercase tracking-wider text-emerald-700">
                1-Click Start
              </p>
              <h3 className="mt-2 text-lg font-extrabold text-slate-900 group-hover:text-emerald-800">
                Ready-to-Use Templates
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">
                Weekend Goa Trip, Bachelor Flat Monthly Bills, Birthday Party, Manali Road Trip,
                Digha Escape, and Office Team Lunch checklists.
              </p>
              <span className="mt-4 inline-flex items-center gap-1 text-sm font-bold text-emerald-700">
                Browse Templates
                <ArrowRight className="h-4 w-4" />
              </span>
            </Link>

            <Link
              href="/guides"
              className="group rounded-3xl border border-emerald-100 bg-white p-6 shadow-sm transition hover:border-emerald-300 hover:shadow-md"
            >
              <p className="text-xs font-bold uppercase tracking-wider text-emerald-700">
                10 Original Articles
              </p>
              <h3 className="mt-2 text-lg font-extrabold text-slate-900 group-hover:text-emerald-800">
                Guides &amp; Trip Budgets
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">
                Real Goa, Digha, and Manali budgets, SplitEasy vs Splitwise, fair roommate rent
                formulas, GST guides, and debt simplification explained.
              </p>
              <span className="mt-4 inline-flex items-center gap-1 text-sm font-bold text-emerald-700">
                Read Guides
                <ArrowRight className="h-4 w-4" />
              </span>
            </Link>
          </div>
        </section>

        {/* Bottom CTA */}
        <section className="mx-auto max-w-5xl px-4 pb-16 sm:px-6">
          <div className="rounded-3xl bg-gradient-to-br from-emerald-600 to-teal-700 px-6 py-10 text-center text-white shadow-lg shadow-emerald-900/15 sm:px-10">
            <h2 className="text-2xl font-extrabold tracking-tight sm:text-3xl">
              Ready for your next trip or shared bill?
            </h2>
            <p className="mx-auto mt-2 max-w-xl text-sm text-emerald-50/90 sm:text-base">
              Create your free account in seconds and invite your group with a single link.
            </p>
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <Link
                href="/login"
                className="inline-flex items-center gap-2 rounded-2xl bg-white px-6 py-3 text-sm font-bold text-emerald-800 shadow-sm transition hover:bg-emerald-50"
              >
                Create Free Account
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/contact"
                className="inline-flex items-center gap-2 rounded-2xl border border-white/30 bg-white/10 px-6 py-3 text-sm font-semibold text-white transition hover:bg-white/20"
              >
                Contact Us
              </Link>
            </div>
          </div>
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}
