'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { ArrowRight, BookOpen, Clock } from 'lucide-react';
import type { GuideArticle, GuideCategory } from '@/data/guides-types';

interface GuidesIndexClientProps {
  articles: GuideArticle[];
  categories: GuideCategory[];
}

export function GuidesIndexClient({ articles, categories }: GuidesIndexClientProps) {
  const [selectedCategory, setSelectedCategory] = useState<'All' | GuideCategory>('All');

  const filtered =
    selectedCategory === 'All'
      ? articles
      : articles.filter((a) => a.category === selectedCategory);

  return (
    <div className="space-y-8">
      {/* Category Pills */}
      <div className="flex flex-wrap gap-2">
        {(['All', ...categories] as const).map((cat) => {
          const active = selectedCategory === cat;
          return (
            <button
              key={cat}
              type="button"
              onClick={() => setSelectedCategory(cat)}
              className={`rounded-full border px-4 py-2 text-xs font-bold transition ${
                active
                  ? 'border-emerald-600 bg-emerald-600 text-white shadow-sm'
                  : 'border-slate-200 bg-white text-slate-600 hover:border-emerald-300 hover:text-emerald-800'
              }`}
            >
              {cat}
            </button>
          );
        })}
      </div>

      {/* Articles Grid */}
      <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
        {filtered.map((article) => (
          <Link
            key={article.slug}
            href={`/guides/${article.slug}`}
            className="group flex flex-col justify-between rounded-3xl border border-slate-200/80 bg-white p-6 shadow-sm transition hover:border-emerald-300 hover:shadow-md"
          >
            <div>
              <div className="flex flex-wrap items-center gap-2 text-xs">
                <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-1 font-bold text-emerald-800">
                  <BookOpen className="h-3 w-3" />
                  {article.category}
                </span>
                <span className="inline-flex items-center gap-1 text-slate-400">
                  <Clock className="h-3 w-3" />
                  {article.readTime}
                </span>
              </div>

              <h2 className="mt-3 text-lg font-extrabold leading-snug text-slate-900 group-hover:text-emerald-800">
                {article.title}
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">{article.description}</p>
            </div>

            <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-4 text-xs">
              <span className="text-slate-400">{article.publishedAt}</span>
              <span className="inline-flex items-center gap-1 font-bold text-emerald-700">
                Read Guide
                <ArrowRight className="h-3.5 w-3.5 transition group-hover:translate-x-0.5" />
              </span>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
