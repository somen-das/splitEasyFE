import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft, ArrowRight, Calculator, CheckCircle2, Clock, LayoutTemplate } from 'lucide-react';
import { SiteHeader } from '@/components/SiteHeader';
import { SiteFooter } from '@/components/SiteFooter';
import { GUIDE_ARTICLES, getGuideBySlug } from '@/data/guides';

export function generateStaticParams() {
  return GUIDE_ARTICLES.map((article) => ({ slug: article.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const article = getGuideBySlug(slug);
  if (!article) {
    return { title: 'Guide Not Found — SplitEasy' };
  }
  return {
    title: `${article.title} — SplitEasy`,
    description: article.description,
  };
}

export default async function GuideArticlePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const article = getGuideBySlug(slug);
  if (!article) notFound();

  const relatedGuides = GUIDE_ARTICLES.filter((g) => g.slug !== article.slug).slice(0, 3);

  return (
    <div className="flex min-h-dvh flex-col bg-slate-50">
      <SiteHeader />

      <main className="flex-1">
        <section className="bg-gradient-to-br from-emerald-600 to-teal-700 px-4 py-12 text-white sm:px-6">
          <div className="mx-auto max-w-4xl">
            <Link
              href="/guides"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-100 hover:text-white"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              All Guides
            </Link>

            <div className="mt-4 flex flex-wrap items-center gap-2 text-xs">
              <span className="rounded-full bg-white/15 px-3 py-1 font-bold backdrop-blur">
                {article.category}
              </span>
              <span className="inline-flex items-center gap-1 text-emerald-100">
                <Clock className="h-3.5 w-3.5" />
                {article.readTime}
              </span>
              <span className="text-emerald-100">· Updated {article.publishedAt}</span>
            </div>

            <h1 className="mt-3 text-2xl font-extrabold tracking-tight sm:text-4xl sm:leading-tight">
              {article.title}
            </h1>
            <p className="mt-3 max-w-2xl text-sm leading-relaxed text-emerald-50/95 sm:text-base">
              {article.description}
            </p>
          </div>
        </section>

        <article className="mx-auto max-w-4xl space-y-8 px-4 py-10 sm:px-6">
          {/* Key Takeaways Box */}
          <div className="rounded-3xl border border-emerald-200 bg-emerald-50/70 p-6">
            <h2 className="text-sm font-extrabold uppercase tracking-wider text-emerald-900">
              Key Takeaways
            </h2>
            <ul className="mt-3 space-y-2 text-sm text-emerald-950">
              {article.takeaways.map((point) => (
                <li key={point} className="flex items-start gap-2.5">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                  <span>{point}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Body Content */}
          <div className="space-y-8 rounded-3xl border border-slate-200/80 bg-white p-6 text-slate-700 shadow-sm sm:p-10">
            {article.sections.map((section) => (
              <section key={section.heading} className="space-y-3">
                <h2 className="text-xl font-extrabold text-slate-900">{section.heading}</h2>
                {section.paragraphs.map((p, idx) => (
                  <p key={idx} className="text-sm leading-relaxed sm:text-[15px]">
                    {p}
                  </p>
                ))}
                {section.bullets && (
                  <ul className="list-disc space-y-1.5 pl-5 text-sm leading-relaxed sm:text-[15px]">
                    {section.bullets.map((b) => (
                      <li key={b}>{b}</li>
                    ))}
                  </ul>
                )}
                {section.table && (
                  <div className="overflow-x-auto pt-2">
                    <table className="w-full min-w-[460px] border-collapse overflow-hidden rounded-2xl border border-slate-200 text-left text-xs sm:text-sm">
                      <thead className="bg-emerald-50 text-emerald-950">
                        <tr>
                          {section.table.headers.map((h) => (
                            <th key={h} className="border-b border-emerald-100 px-3.5 py-2.5 font-bold">
                              {h}
                            </th>
                          ))}
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {section.table.rows.map((row, rIdx) => (
                          <tr key={rIdx} className={rIdx % 2 === 1 ? 'bg-slate-50/60' : 'bg-white'}>
                            {row.map((cell, cIdx) => (
                              <td
                                key={cIdx}
                                className={`px-3.5 py-2.5 ${
                                  cIdx === 0 ? 'font-semibold text-slate-900' : 'text-slate-600'
                                }`}
                              >
                                {cell}
                              </td>
                            ))}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </section>
            ))}

            {/* Contextual Tool CTAs */}
            {(article.relatedCalculator || article.relatedTemplate) && (
              <div className="flex flex-wrap gap-3 border-t border-slate-100 pt-6">
                {article.relatedCalculator && (
                  <Link
                    href={article.relatedCalculator.href}
                    className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-bold text-white transition hover:bg-emerald-700"
                  >
                    <Calculator className="h-4 w-4" />
                    {article.relatedCalculator.label}
                  </Link>
                )}
                {article.relatedTemplate && (
                  <Link
                    href={`/templates?use=${article.relatedTemplate.slug}`}
                    className="inline-flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-sm font-bold text-emerald-800 transition hover:bg-emerald-100"
                  >
                    <LayoutTemplate className="h-4 w-4" />
                    {article.relatedTemplate.label}
                  </Link>
                )}
              </div>
            )}
          </div>

          {/* Related Guides */}
          <section className="space-y-4 pt-2">
            <h2 className="text-lg font-extrabold text-slate-900">Read Next</h2>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              {relatedGuides.map((guide) => (
                <Link
                  key={guide.slug}
                  href={`/guides/${guide.slug}`}
                  className="group flex flex-col justify-between rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm transition hover:border-emerald-300"
                >
                  <div>
                    <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-700">
                      {guide.category}
                    </span>
                    <h3 className="mt-1 text-sm font-bold leading-snug text-slate-900 group-hover:text-emerald-800">
                      {guide.title}
                    </h3>
                  </div>
                  <span className="mt-3 inline-flex items-center gap-1 text-xs font-bold text-emerald-700">
                    Read
                    <ArrowRight className="h-3 w-3" />
                  </span>
                </Link>
              ))}
            </div>
          </section>
        </article>
      </main>

      <SiteFooter />
    </div>
  );
}
