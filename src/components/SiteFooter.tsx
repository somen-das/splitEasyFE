import React from 'react';
import Link from 'next/link';
import { BrandLogo } from '@/components/BrandLogo';

const CONTACT_EMAIL = process.env.NEXT_PUBLIC_CONTACT_EMAIL || 'support@spliteasy.app';

export function SiteFooter() {
  const year = new Date().getFullYear();

  return (
    <footer className="border-t border-emerald-100 bg-white">
      <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
        <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-4">
          <div className="space-y-3">
            <Link href="/" className="inline-flex items-center gap-2.5">
              <BrandLogo size={32} />
              <span className="text-base font-extrabold tracking-tight text-slate-900">
                SplitEasy
              </span>
            </Link>
            <p className="max-w-xs text-xs leading-relaxed text-slate-500">
              Free mobile-first group expense splitter with automatic debt simplification, UPI deep
              links, public calculators, and tamper-proof trip history.
            </p>
          </div>

          <div>
            <h2 className="text-xs font-bold uppercase tracking-wider text-slate-900">
              Free Tools
            </h2>
            <ul className="mt-3 space-y-2 text-sm text-slate-600">
              <li>
                <Link href="/calculators/trip-budget-splitter" className="transition hover:text-emerald-700">
                  Trip Budget Splitter
                </Link>
              </li>
              <li>
                <Link href="/calculators/roommate-rent-splitter" className="transition hover:text-emerald-700">
                  Roommate Rent Splitter
                </Link>
              </li>
              <li>
                <Link href="/calculators/restaurant-bill-splitter" className="transition hover:text-emerald-700">
                  Restaurant Bill Splitter
                </Link>
              </li>
              <li>
                <Link href="/calculators/365-day-savings-challenge" className="transition hover:text-emerald-700">
                  365-Day Savings Tracker
                </Link>
              </li>
              <li>
                <Link href="/templates" className="transition hover:text-emerald-700">
                  Budget Templates
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h2 className="text-xs font-bold uppercase tracking-wider text-slate-900">
              Learn
            </h2>
            <ul className="mt-3 space-y-2 text-sm text-slate-600">
              <li>
                <Link href="/how-it-works" className="transition hover:text-emerald-700">
                  How It Works
                </Link>
              </li>
              <li>
                <Link href="/guides" className="transition hover:text-emerald-700">
                  Guides &amp; Blog
                </Link>
              </li>
              <li>
                <Link href="/faq" className="transition hover:text-emerald-700">
                  FAQ
                </Link>
              </li>
              <li>
                <Link href="/login" className="transition hover:text-emerald-700">
                  Log In / Register
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h2 className="text-xs font-bold uppercase tracking-wider text-slate-900">
              Company &amp; Legal
            </h2>
            <ul className="mt-3 space-y-2 text-sm text-slate-600">
              <li>
                <Link href="/about" className="transition hover:text-emerald-700">
                  About Us
                </Link>
              </li>
              <li>
                <Link href="/contact" className="transition hover:text-emerald-700">
                  Contact Us
                </Link>
              </li>
              <li>
                <Link href="/privacy-policy" className="transition hover:text-emerald-700">
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link href="/terms" className="transition hover:text-emerald-700">
                  Terms of Service
                </Link>
              </li>
              <li>
                <a
                  href={`mailto:${CONTACT_EMAIL}`}
                  className="transition hover:text-emerald-700"
                >
                  {CONTACT_EMAIL}
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-8 flex flex-col items-center justify-between gap-2 border-t border-slate-100 pt-6 text-xs text-slate-400 sm:flex-row">
          <p>&copy; {year} SplitEasy. All rights reserved.</p>
          <p>Built for transparent group expense tracking &amp; UPI settlements.</p>
        </div>
      </div>
    </footer>
  );
}
