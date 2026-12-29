import type { Metadata } from 'next';
import Link from 'next/link';
import { SiteHeader } from '@/components/SiteHeader';
import { SiteFooter } from '@/components/SiteFooter';

export const metadata: Metadata = {
  title: 'Terms of Service — SplitEasy',
  description:
    'Terms of Service for using the SplitEasy group expense splitter web application, free calculators, templates, and guides.',
};

const CONTACT_EMAIL = process.env.NEXT_PUBLIC_CONTACT_EMAIL || 'support@spliteasy.app';
const LAST_UPDATED = 'December 28, 2026';

export default function TermsPage() {
  return (
    <div className="flex min-h-dvh flex-col bg-slate-50">
      <SiteHeader />

      <main className="flex-1">
        <section className="bg-gradient-to-br from-emerald-600 to-teal-700 px-4 py-12 text-white sm:px-6">
          <div className="mx-auto max-w-4xl">
            <p className="text-xs font-bold uppercase tracking-wider text-emerald-100">Legal</p>
            <h1 className="mt-2 text-3xl font-extrabold tracking-tight sm:text-4xl">
              Terms of Service
            </h1>
            <p className="mt-2 text-sm text-emerald-50/90">Last updated: {LAST_UPDATED}</p>
          </div>
        </section>

        <article className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
          <div className="space-y-8 rounded-3xl border border-slate-200/80 bg-white p-6 text-sm leading-relaxed text-slate-700 shadow-sm sm:p-10 sm:text-[15px]">
            <section className="space-y-2.5">
              <h2 className="text-lg font-extrabold text-slate-900">1. Acceptance of Terms</h2>
              <p>
                By accessing or using SplitEasy (including our public calculators, guides, budget
                templates, and group expense tracking app), you agree to be bound by these Terms of
                Service and our{' '}
                <Link href="/privacy-policy" className="font-semibold text-emerald-700 underline">
                  Privacy Policy
                </Link>
                . If you do not agree, please discontinue use of the service.
              </p>
            </section>

            <section className="space-y-2.5">
              <h2 className="text-lg font-extrabold text-slate-900">
                2. Expense Tracking Only — Not a Payment Processor
              </h2>
              <p>
                SplitEasy is an informational ledger, calculator, and settlement-planning tool. We
                do not hold funds, act as a bank or escrow service, process UPI transfers, or
                guarantee repayment between group members. Any external <code>upi://pay</code> link
                or WhatsApp share simply opens your chosen third-party app.
              </p>
            </section>

            <section className="space-y-2.5">
              <h2 className="text-lg font-extrabold text-slate-900">
                3. Account Responsibilities &amp; Verification
              </h2>
              <ul className="list-disc space-y-1.5 pl-5">
                <li>You are responsible for maintaining the confidentiality of your password and email account.</li>
                <li>
                  You must provide accurate information—including a valid email address for OTP
                  verification and your own UPI ID if you choose to receive UPI deep-link payments.
                </li>
                <li>
                  You agree not to impersonate other users, falsely record payments, or misuse
                  invite links or contact forms.
                </li>
              </ul>
            </section>

            <section className="space-y-2.5">
              <h2 className="text-lg font-extrabold text-slate-900">
                4. Payment Confirmations &amp; Closed Trips
              </h2>
              <p>
                To help prevent disputes, only the listed receiver can mark a settlement transfer as
                received, and only the trip creator can close a settled group. Once closed, a trip
                is intentionally locked into read-only history and cannot be edited, deleted, or
                reopened through normal app features. Please verify all amounts carefully before
                confirming receipt or closing a trip.
              </p>
            </section>

            <section className="space-y-2.5">
              <h2 className="text-lg font-extrabold text-slate-900">
                5. Free Calculators, Templates &amp; Guides
              </h2>
              <p>
                All budget estimates, GST percentages, trip cost guides, and savings projections are
                provided for general planning purposes only and do not constitute formal financial,
                tax, or legal advice. Real-world prices, hotel rates, and tax rules may vary.
              </p>
            </section>

            <section className="space-y-2.5">
              <h2 className="text-lg font-extrabold text-slate-900">
                6. Third-Party Advertising &amp; Links
              </h2>
              <p>
                Public pages on SplitEasy may display advertisements served by third-party networks
                such as Google AdSense. We are not responsible for the content, accuracy, or privacy
                practices of external websites or apps linked from SplitEasy.
              </p>
            </section>

            <section className="space-y-2.5">
              <h2 className="text-lg font-extrabold text-slate-900">
                7. Limitation of Liability
              </h2>
              <p>
                SplitEasy is provided &quot;as is&quot; without warranties of any kind. To the
                maximum extent permitted by law, we are not liable for any indirect, incidental, or
                financial disputes arising between group members, calculation errors resulting from
                incorrectly entered figures, or temporary service outages.
              </p>
            </section>

            <section className="space-y-2.5">
              <h2 className="text-lg font-extrabold text-slate-900">8. Changes &amp; Contact</h2>
              <p>
                We may update these Terms from time to time; continued use after updates signifies
                acceptance. For questions regarding these Terms, email{' '}
                <a
                  href={`mailto:${CONTACT_EMAIL}`}
                  className="font-semibold text-emerald-700 underline"
                >
                  {CONTACT_EMAIL}
                </a>{' '}
                or visit our{' '}
                <Link href="/contact" className="font-semibold text-emerald-700 underline">
                  Contact page
                </Link>
                .
              </p>
            </section>
          </div>
        </article>
      </main>

      <SiteFooter />
    </div>
  );
}
