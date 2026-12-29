'use client';

import React, { useState } from 'react';
import { ChevronDown } from 'lucide-react';

export interface FaqGroup {
  category: string;
  items: { q: string; a: string }[];
}

export function FaqAccordion({ groups }: { groups: FaqGroup[] }) {
  const [openKey, setOpenKey] = useState<string>('0-0');

  return (
    <div className="space-y-8">
      {groups.map((group, gIdx) => (
        <section key={group.category} className="space-y-3">
          <h2 className="text-lg font-extrabold text-slate-900">{group.category}</h2>
          <div className="divide-y divide-slate-100 overflow-hidden rounded-3xl border border-slate-200/80 bg-white shadow-sm">
            {group.items.map((item, iIdx) => {
              const key = `${gIdx}-${iIdx}`;
              const isOpen = openKey === key;
              return (
                <div key={item.q}>
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpenKey(isOpen ? '' : key)}
                    className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left transition hover:bg-emerald-50/40"
                  >
                    <span className="text-sm font-bold text-slate-900 sm:text-base">{item.q}</span>
                    <ChevronDown
                      className={`h-4 w-4 shrink-0 text-emerald-700 transition-transform ${
                        isOpen ? 'rotate-180' : ''
                      }`}
                    />
                  </button>
                  {isOpen && (
                    <div className="px-5 pb-5 text-sm leading-relaxed text-slate-600">{item.a}</div>
                  )}
                </div>
              );
            })}
          </div>
        </section>
      ))}
    </div>
  );
}
