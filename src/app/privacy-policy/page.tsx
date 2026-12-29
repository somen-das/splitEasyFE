import type { Metadata } from 'next';
import Link from 'next/link';
import { SiteHeader } from '@/components/SiteHeader';
import { SiteFooter } from '@/components/SiteFooter';

export const metadata: Metadata = {
  title: 'Privacy Policy — SplitEasy',
  description:
    'Read the SplitEasy Privacy Policy, including how we handle account data, group expenses, UPI links, cookies, and Google AdSense advertising disclosures.',
};

const CONTACT_EMAIL = process.env.NEXT_PUBLIC_CONTACT_EMAIL || 'support@spliteasy.app';
const LAST_UPDATED = 'December 28, 2026';

export default function PrivacyPolicyPage() {
  return (
    <div className="flex min-h-dvh flex-col bg-slate-50">
      <SiteHeader />

      <main className="flex-1">
        <section className="bg-gradient-to-br from-emerald-600 to-teal-700 px-4 py-12 text-white sm:px-6">
          <div className="mx-auto max-w-4xl">
            <p className="text-xs font-bold uppercase tracking-wider text-emerald-100">Legal</p>
            <h1 className="mt-2 text-3xl font-extrabold tracking-tight sm:text-4xl">
              Privacy Policy
            </h1>
            <p className="mt-2 text-sm text-emerald-50/90">Last updated: {LAST_UPDATED}</p>
          </div>
        </section>

        <article className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
          <div className="space-y-8 rounded-3xl border border-slate-200/80 bg-white p-6 text-sm leading-relaxed text-slate-700 shadow-sm sm:p-10 sm:text-[15px]">
            <section className="space-y-2.5">
              <h2 className="text-lg font-extrabold text-slate-900">1. Overview</h2>
              <p>
                SplitEasy (&quot;we&quot;, &quot;our&quot;, or &quot;us&quot;) respects your
                privacy. This Privacy Policy explains what information we collect when you visit our
                website or use the SplitEasy group expense splitter Progressive Web App, how we use
                and safeguard that information, and the choices you have regarding your data and
                advertising preferences.
              </p>
            </section>

            <section className="space-y-2.5">
              <h2 className="text-lg font-extrabold text-slate-900">
                2. Information We Collect
              </h2>
              <ul className="list-disc space-y-1.5 pl-5">
                <li>
                  <strong>Account Information:</strong> Your display name, email address, securely
                  hashed password (never stored in plain text), and optional UPI ID if you choose to
                  add one.
                </li>
                <li>
                  <strong>Group &amp; Expense Data:</strong> Group titles, invite codes, member
                  lists, expense descriptions, amounts, payers, splits, recorded settlement
                  payments, and closed-trip history.
                </li>
                <li>
                  <strong>Contact Messages:</strong> When you use our{' '}
                  <Link href="/contact" className="font-semibold text-emerald-700 underline">
                    Contact page
                  </Link>
                  , we collect your name, email address, topic, and message so we can respond to
                  your inquiry.
                </li>
                <li>
                  <strong>Browser Storage &amp; Technical Data:</strong> Authentication tokens
                  stored in browser <code>localStorage</code> to keep you signed in, service worker
                  caching for static icons/manifest files, and basic server logs (such as IP address
                  and request timestamps) used for reliability and security.
                </li>
              </ul>
            </section>

            <section className="space-y-2.5">
              <h2 className="text-lg font-extrabold text-slate-900">
                3. How We Use Your Information
              </h2>
              <ul className="list-disc space-y-1.5 pl-5">
                <li>To create and maintain your SplitEasy account and authenticate requests.</li>
                <li>To calculate shared expense balances, debt simplifications, and summaries.</li>
                <li>
                  To generate optional <code>upi://</code> payment links directly between group
                  members (SplitEasy never processes payments, handles funds, or stores UPI PINs,
                  bank credentials, or card numbers).
                </li>
                <li>To preserve completed trips in read-only history for group members.</li>
                <li>To respond to support questions, bug reports, or privacy requests.</li>
              </ul>
              <p>We do not sell your personal information to third parties.</p>
            </section>

            <section className="space-y-2.5">
              <h2 className="text-lg font-extrabold text-slate-900">
                4. Google AdSense, Cookies &amp; Third-Party Advertising
              </h2>
              <p>
                We may use third-party advertising services, including{' '}
                <strong>Google AdSense</strong>, to serve ads on public pages of SplitEasy.
              </p>
              <ul className="list-disc space-y-1.5 pl-5">
                <li>
                  Third-party vendors, including Google, use cookies to serve ads based on a
                  user&apos;s prior visits to this website or other websites on the internet.
                </li>
                <li>
                  Google&apos;s use of advertising cookies enables it and its partners to serve ads
                  to users based on their visit to SplitEasy and/or other sites across the web.
                </li>
                <li>
                  Users may opt out of personalized advertising by visiting{' '}
                  <a
                    href="https://www.google.com/settings/ads"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-semibold text-emerald-700 underline"
                  >
                    Google Ads Settings
                  </a>{' '}
                  or by opting out of a third-party vendor&apos;s use of cookies for personalized
                  advertising at{' '}
                  <a
                    href="https://www.aboutads.info/choices/"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-semibold text-emerald-700 underline"
                  >
                    www.aboutads.info/choices
                  </a>
                  .
                </li>
                <li>
                  You can also review how Google uses information from sites that use its services at{' '}
                  <a
                    href="https://policies.google.com/technologies/partner-sites"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-semibold text-emerald-700 underline"
                  >
                    policies.google.com/technologies/partner-sites
                  </a>
                  .
                </li>
              </ul>
              <p>
                You may disable cookies through your individual browser settings at any time. Note
                that disabling browser storage may prevent automatic sign-in from working properly.
              </p>
            </section>

            <section className="space-y-2.5">
              <h2 className="text-lg font-extrabold text-slate-900">
                5. Third-Party Links &amp; Apps
              </h2>
              <p>
                SplitEasy provides convenience links that launch external apps such as WhatsApp
                (<code>wa.me</code>) and installed UPI payment apps (<code>upi://pay</code>). Those
                external services operate independently under their own privacy policies and terms.
              </p>
            </section>

            <section className="space-y-2.5">
              <h2 className="text-lg font-extrabold text-slate-900">
                6. Data Security &amp; Retention
              </h2>
              <p>
                Passwords are stored exclusively as salted bcrypt hashes, and protected API routes
                require valid JSON Web Tokens (JWT). Active group data is retained while the group
                exists; closed trips remain locked in history for members to review. While no online
                system can guarantee 100% security, we follow standard practices to protect your
                account and data.
              </p>
            </section>

            <section className="space-y-2.5">
              <h2 className="text-lg font-extrabold text-slate-900">
                7. Your Privacy Rights
              </h2>
              <p>
                You can update your display name or clear your optional UPI ID anytime from the
                Profile dialog on your dashboard. To request access to or deletion of your account
                and personal data, contact us using the details below.
              </p>
            </section>

            <section className="space-y-2.5">
              <h2 className="text-lg font-extrabold text-slate-900">8. Children&apos;s Privacy</h2>
              <p>
                SplitEasy is not directed to children under 13 years of age, and we do not knowingly
                collect personal information from children under 13. If you believe a child has
                provided personal data, please contact us so we can remove it promptly.
              </p>
            </section>

            <section className="space-y-2.5">
              <h2 className="text-lg font-extrabold text-slate-900">
                9. Changes to This Policy
              </h2>
              <p>
                We may update this Privacy Policy periodically as SplitEasy evolves or as
                regulatory and advertising requirements change. Updates will be posted on this page
                with an updated revision date.
              </p>
            </section>

            <section className="space-y-2.5 rounded-2xl border border-emerald-100 bg-emerald-50/60 p-5">
              <h2 className="text-base font-extrabold text-slate-900">10. Contact Us</h2>
              <p>
                If you have questions about this Privacy Policy or your data, email us at{' '}
                <a
                  href={`mailto:${CONTACT_EMAIL}`}
                  className="font-semibold text-emerald-800 underline"
                >
                  {CONTACT_EMAIL}
                </a>{' '}
                or submit a message via our{' '}
                <Link href="/contact" className="font-semibold text-emerald-800 underline">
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
