import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import { SiteHeader } from '@/components/SiteHeader';
import { SiteFooter } from '@/components/SiteFooter';
import { SalaryBudgetCalculator } from '@/components/calculators/SalaryBudgetCalculator';

export const metadata: Metadata = {
  title: 'Salary Budget Planner & Emergency Fund Calculator (India ₹) — SplitEasy',
  description:
    'Free salary management calculator for salaried employees in India. Plan how much to spend on needs, wants for a balanced life, monthly savings/SIPs, and your 6-month emergency fund.',
};

export default function SalaryBudgetPlannerPage() {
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
              Salary Budget &amp; Emergency Fund Planner
            </h1>
            <p className="mt-2 max-w-2xl text-sm text-emerald-50/95 sm:text-base">
              Learn exactly how much of your monthly salary to spend on essentials, guilt-free
              lifestyle, investments, and your emergency safety net—no login required.
            </p>
          </div>
        </section>

        <section className="mx-auto max-w-5xl space-y-8 px-4 py-10 sm:px-6">
          <SalaryBudgetCalculator />

          <article className="space-y-4 rounded-3xl border border-slate-200/80 bg-white p-6 text-sm leading-relaxed text-slate-600 shadow-sm sm:p-8">
            <h2 className="text-xl font-extrabold text-slate-900">
              How salaried earners can live a financially balanced life
            </h2>
            <p>
              Good money management is not about cutting out every coffee or avoiding trips with
              friends—it is about giving every rupee a clear job on payday. Separating{' '}
              <strong>Needs</strong> (housing, food, commute, utilities, insurance),{' '}
              <strong>Wants</strong> (dining, travel, hobbies, family treats), and{' '}
              <strong>Savings</strong> (emergency fund + long-term SIPs) protects your future while
              letting you enjoy the present guilt-free.
            </p>
            <ul className="list-disc space-y-1.5 pl-5">
              <li>
                <strong>Keep an emergency fund separate:</strong> Hold 3–6 months (or 6–12 months
                for families/solo earners) of essential living expenses in an instant-access savings
                account, sweep-in FD, or liquid fund.
              </li>
              <li>
                <strong>Protect against surprise bills first:</strong> Basic health insurance and
                term life insurance (if you have dependents) stop a single hospital bill from wiping
                out years of savings.
              </li>
              <li>
                <strong>Automate salary-day transfers:</strong> Move savings first as soon as your
                salary lands—what stays in your spending account can be enjoyed stress-free.
              </li>
              <li>
                <strong>Disclaimer:</strong> All allocations and salary slabs shown here are
                educational planning guidelines, not personalized tax or investment advice.
              </li>
            </ul>
          </article>
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}
