import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowRight, Home, Plane, Utensils, Wallet } from 'lucide-react';
import { SiteHeader } from '@/components/SiteHeader';
import { SiteFooter } from '@/components/SiteFooter';

export const metadata: Metadata = {
  title: 'Free Bill & Budget Split Calculators — SplitEasy',
  description:
    'Free online calculators with no login required: Trip Budget Splitter, Roommate Rent & Utility Splitter, Restaurant Bill & Tip Splitter, and Salary Budget & Emergency Fund Planner.',
};

const TOOLS = [
  {
    href: '/calculators/trip-budget-splitter',
    icon: Plane,
    title: 'Trip Budget Splitter',
    tag: 'Trips',
    description:
      'Enter group size, days, hotel, food, travel, and activities to calculate instant per-person and daily trip estimates with an emergency buffer.',
  },
  {
    href: '/calculators/roommate-rent-splitter',
    icon: Home,
    title: 'Flat / Roommate Rent & Utility Splitter',
    tag: 'Roommates',
    description:
      'Split rent equally or proportionally by bedroom sq.ft. while dividing electricity, WiFi, maid, and water bills fairly across flatmates.',
  },
  {
    href: '/calculators/restaurant-bill-splitter',
    icon: Utensils,
    title: 'Restaurant Bill & Tip Splitter',
    tag: 'Dining',
    description:
      'Add food subtotal, GST (5%, 12%, 18%, or custom), and optional tip to get the exact grand total and per-head amount in seconds.',
  },
  {
    href: '/calculators/salary-budget-planner',
    icon: Wallet,
    title: 'Salary Budget & Emergency Fund Planner',
    tag: 'Personal Finance',
    description:
      'Plan your monthly salary across Needs, balanced-life Wants, SIP/Savings, and a 3–12 month Emergency Fund—plus a salary-wise guide for ₹15k to ₹1.5L.',
  },
  // {
  //   href: '/calculators/365-day-savings-challenge',
  //   icon: PiggyBank,
  //   title: '365-Day Savings Challenge Calculator',
  //   tag: 'Bonus Tool',
  //   description:
  //     'Plan the classic ₹1/day ladder (₹66,795/year) or custom daily goals, view milestones, and check off completed days right in your browser.',
  // },
];

export default function CalculatorsHubPage() {
  return (
    <div className="flex min-h-dvh flex-col bg-slate-50">
      <SiteHeader />

      <main className="flex-1">
        <section className="bg-gradient-to-br from-emerald-600 to-teal-700 px-4 py-14 text-white sm:px-6">
          <div className="mx-auto max-w-5xl">
            <p className="text-xs font-bold uppercase tracking-wider text-emerald-100">
              Free Tools · No Login Required
            </p>
            <h1 className="mt-2 text-3xl font-extrabold tracking-tight sm:text-4xl">
              Free Expense &amp; Budget Calculators
            </h1>
            <p className="mt-3 max-w-2xl text-sm leading-relaxed text-emerald-50/95 sm:text-base">
              Run instant calculations right in your browser for trips, roommate bills, restaurant
              GST, and yearly savings goals—then copy a ready-to-share WhatsApp summary.
            </p>
          </div>
        </section>

        <section className="mx-auto max-w-5xl px-4 py-12 sm:px-6">
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            {TOOLS.map((tool) => {
              const Icon = tool.icon;
              return (
                <Link
                  key={tool.href}
                  href={tool.href}
                  className="group flex flex-col justify-between rounded-3xl border border-slate-200/80 bg-white p-6 shadow-sm transition hover:border-emerald-300 hover:shadow-md"
                >
                  <div>
                    <div className="flex items-center justify-between">
                      <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-700">
                        <Icon className="h-6 w-6" />
                      </div>
                      <span className="rounded-full bg-emerald-50 px-2.5 py-1 text-[11px] font-bold text-emerald-800">
                        {tool.tag}
                      </span>
                    </div>
                    <h2 className="mt-4 text-xl font-extrabold text-slate-900 group-hover:text-emerald-800">
                      {tool.title}
                    </h2>
                    <p className="mt-2 text-sm leading-relaxed text-slate-600">
                      {tool.description}
                    </p>
                  </div>

                  <span className="mt-6 inline-flex items-center gap-1.5 text-sm font-bold text-emerald-700">
                    Open Calculator
                    <ArrowRight className="h-4 w-4 transition group-hover:translate-x-0.5" />
                  </span>
                </Link>
              );
            })}
          </div>
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}
