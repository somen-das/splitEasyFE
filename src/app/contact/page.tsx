import type { Metadata } from 'next';
import Link from 'next/link';
import { Clock, Mail, ShieldCheck } from 'lucide-react';
import { SiteHeader } from '@/components/SiteHeader';
import { SiteFooter } from '@/components/SiteFooter';
import { ContactForm } from '@/components/ContactForm';

export const metadata: Metadata = {
  title: 'Contact Us — SplitEasy',
  description:
    'Get in touch with the SplitEasy team for support, bug reports, feedback, or privacy and data requests.',
};

const CONTACT_EMAIL = process.env.NEXT_PUBLIC_CONTACT_EMAIL || 'support@spliteasy.app';

export default function ContactPage() {
  return (
    <div className="flex min-h-dvh flex-col bg-slate-50">
      <SiteHeader />

      <main className="flex-1">
        <section className="bg-gradient-to-br from-emerald-600 to-teal-700 px-4 py-12 text-white sm:px-6">
          <div className="mx-auto max-w-5xl">
            <p className="text-xs font-bold uppercase tracking-wider text-emerald-100">
              Contact Us
            </p>
            <h1 className="mt-2 text-3xl font-extrabold tracking-tight sm:text-4xl">
              We&apos;d love to hear from you.
            </h1>
            <p className="mt-3 max-w-2xl text-sm leading-relaxed text-emerald-50/95 sm:text-base">
              Questions about splitting expenses, reporting a bug, suggesting a feature, or
              requesting account/privacy help? Send us a message below.
            </p>
          </div>
        </section>

        <section className="mx-auto max-w-5xl px-4 py-10 sm:px-6 sm:py-12">
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-5">
            {/* Contact Details Column */}
            <div className="space-y-4 lg:col-span-2">
              <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700">
                  <Mail className="h-5 w-5" />
                </div>
                <h2 className="mt-3 text-base font-bold text-slate-900">Email Support</h2>
                <p className="mt-1 text-xs leading-relaxed text-slate-500">
                  Prefer email? Reach us directly anytime.
                </p>
                <a
                  href={`mailto:${CONTACT_EMAIL}`}
                  className="mt-2 inline-block text-sm font-bold text-emerald-700 hover:underline"
                >
                  {CONTACT_EMAIL}
                </a>
              </div>

              <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700">
                  <Clock className="h-5 w-5" />
                </div>
                <h2 className="mt-3 text-base font-bold text-slate-900">Typical Response Time</h2>
                <p className="mt-1 text-sm text-slate-600">
                  We usually reply within 1–2 business days.
                </p>
              </div>

              <div className="rounded-2xl border border-emerald-100 bg-emerald-50/70 p-5">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white text-emerald-700 shadow-sm">
                  <ShieldCheck className="h-5 w-5" />
                </div>
                <h2 className="mt-3 text-base font-bold text-slate-900">Privacy Requests</h2>
                <p className="mt-1 text-xs leading-relaxed text-slate-700">
                  Never share passwords or UPI PINs in support messages. Review how we handle your
                  data in our{' '}
                  <Link
                    href="/privacy-policy"
                    className="font-semibold text-emerald-800 underline"
                  >
                    Privacy Policy
                  </Link>
                  .
                </p>
              </div>
            </div>

            {/* Interactive Contact Form */}
            <div className="rounded-3xl border border-slate-200/80 bg-white p-6 shadow-sm sm:p-8 lg:col-span-3">
              <h2 className="text-xl font-extrabold text-slate-900">Send a Message</h2>
              <p className="mt-1 text-sm text-slate-500">
                Fill out the form and we will get back to you via email.
              </p>
              <div className="mt-6">
                <ContactForm />
              </div>
            </div>
          </div>
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}
