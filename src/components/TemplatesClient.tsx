'use client';

import React, { useEffect, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { Check, Copy, Loader2, Sparkles, Users } from 'lucide-react';
import { Modal } from '@/components/Modal';
import { useAuth } from '@/components/AuthContext';
import { useToast } from '@/components/Toast';
import { api, getErrorMessage } from '@/lib/api';
import { copyToClipboard } from '@/lib/clipboard';
import { formatINR } from '@/lib/format';
import type { BudgetTemplate } from '@/data/templates';
import type { Group } from '@/types';

interface TemplatesClientProps {
  templates: BudgetTemplate[];
}

export function TemplatesClient({ templates }: TemplatesClientProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { user, loading: authLoading } = useAuth();
  const { showToast } = useToast();

  const [selectedTemplate, setSelectedTemplate] = useState<BudgetTemplate | null>(null);
  const [groupTitle, setGroupTitle] = useState('');
  const [creating, setCreating] = useState(false);
  const [error, setError] = useState('');
  const [copiedSlug, setCopiedSlug] = useState('');

  // Auto-open modal when returning from /login?next=/templates?use=slug
  useEffect(() => {
    const useSlug = searchParams.get('use');
    if (!useSlug || authLoading) return;
    const match = templates.find((t) => t.slug === useSlug);
    if (!match) return;
    if (user) {
      setSelectedTemplate(match);
      setGroupTitle(match.suggestedGroupTitle);
    }
  }, [searchParams, templates, user, authLoading]);

  const handleUseTemplate = (template: BudgetTemplate) => {
    if (!user) {
      const next = encodeURIComponent(`/templates?use=${template.slug}`);
      router.push(`/login?next=${next}`);
      return;
    }
    setError('');
    setSelectedTemplate(template);
    setGroupTitle(template.suggestedGroupTitle);
  };

  const handleCopyBudget = async (template: BudgetTemplate) => {
    const total = template.items.reduce((s, item) => s + item.estimatedAmount, 0);
    const lines = [
      `*${template.title} (${template.durationLabel} · ${template.defaultMembers} people)*`,
      ...template.items.map((item) => `• ${item.title}: ${formatINR(item.estimatedAmount)}`),
      '',
      `Total Estimate: *${formatINR(total)}*`,
      `Per Person: *${formatINR(total / template.defaultMembers)}*`,
    ];
    const ok = await copyToClipboard(lines.join('\n'));
    if (ok) {
      setCopiedSlug(template.slug);
      showToast('Template budget copied!');
      window.setTimeout(() => setCopiedSlug(''), 2000);
    }
  };

  const handleCreateFromTemplate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedTemplate) return;
    const trimmed = groupTitle.trim();
    if (!trimmed) {
      setError('Please enter a group name.');
      return;
    }

    setCreating(true);
    setError('');
    try {
      const { data } = await api.post<{ group: Group }>('/groups', { title: trimmed });
      const checklistText = selectedTemplate.items
        .map((i) => `${i.title}: ${formatINR(i.estimatedAmount)}`)
        .join('\n');
      await copyToClipboard(`${trimmed} — Planned Budget:\n${checklistText}`);
      showToast(`Created "${data.group.title}" & copied budget checklist!`);
      setSelectedTemplate(null);
      router.push(`/group/${data.group._id}`);
    } catch (err) {
      setError(getErrorMessage(err, 'Could not create group from template'));
    } finally {
      setCreating(false);
    }
  };

  return (
    <>
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {templates.map((template) => {
          const total = template.items.reduce((s, i) => s + i.estimatedAmount, 0);
          const perPerson = total / template.defaultMembers;

          return (
            <article
              key={template.slug}
              className="flex flex-col justify-between rounded-3xl border border-slate-200/80 bg-white p-6 shadow-sm"
            >
              <div>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-800">
                    {template.category} · {template.durationLabel}
                  </span>
                  <span className="inline-flex items-center gap-1 text-xs font-semibold text-slate-500">
                    <Users className="h-3.5 w-3.5" />
                    {template.defaultMembers} people
                  </span>
                </div>

                <h2 className="mt-3 text-xl font-extrabold text-slate-900">{template.title}</h2>
                <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
                  {template.description}
                </p>

                <div className="mt-4 divide-y divide-slate-100 rounded-2xl border border-slate-100 bg-slate-50/70 px-4">
                  {template.items.map((item) => (
                    <div
                      key={item.title}
                      className="flex items-start justify-between gap-3 py-2.5 text-xs"
                    >
                      <div className="min-w-0">
                        <p className="font-bold text-slate-800">{item.title}</p>
                        <p className="text-[11px] text-slate-500">{item.note}</p>
                      </div>
                      <span className="shrink-0 font-extrabold text-slate-900">
                        {formatINR(item.estimatedAmount)}
                      </span>
                    </div>
                  ))}
                </div>

                <div className="mt-4 flex items-center justify-between rounded-2xl bg-emerald-50/80 px-4 py-3">
                  <div>
                    <p className="text-[10px] font-bold uppercase tracking-wider text-emerald-700">
                      Total Estimate
                    </p>
                    <p className="text-base font-extrabold text-slate-900">{formatINR(total)}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-[10px] font-bold uppercase tracking-wider text-emerald-700">
                      Per Person
                    </p>
                    <p className="text-base font-extrabold text-emerald-800">
                      {formatINR(perPerson)}
                    </p>
                  </div>
                </div>
              </div>

              <div className="mt-5 flex gap-2.5">
                <button
                  type="button"
                  onClick={() => handleUseTemplate(template)}
                  className="flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 px-4 py-3 text-sm font-bold text-white shadow-sm shadow-emerald-600/20 transition hover:from-emerald-700 hover:to-teal-700"
                >
                  <Sparkles className="h-4 w-4" />
                  Use This Template
                </button>
                <button
                  type="button"
                  onClick={() => handleCopyBudget(template)}
                  className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 py-3 text-xs font-bold text-slate-700 transition hover:bg-slate-50"
                >
                  {copiedSlug === template.slug ? (
                    <>
                      <Check className="h-4 w-4 text-emerald-600" />
                      Copied
                    </>
                  ) : (
                    <>
                      <Copy className="h-4 w-4" />
                      Copy
                    </>
                  )}
                </button>
              </div>
            </article>
          );
        })}
      </div>

      {/* Create Group From Template Modal */}
      <Modal
        open={Boolean(selectedTemplate)}
        onClose={creating ? () => {} : () => setSelectedTemplate(null)}
        title="Use Template to Create Group"
        subtitle={
          selectedTemplate
            ? `Creates a fresh SplitEasy group and copies the ${selectedTemplate.items.length}-item checklist to your clipboard.`
            : undefined
        }
      >
        {selectedTemplate && (
          <form onSubmit={handleCreateFromTemplate} className="space-y-4">
            {error && (
              <div className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-sm text-rose-700">
                {error}
              </div>
            )}

            <div>
              <label htmlFor="tpl-title" className="mb-1.5 block text-sm font-semibold text-slate-700">
                Group Name
              </label>
              <input
                id="tpl-title"
                type="text"
                autoFocus
                maxLength={100}
                value={groupTitle}
                onChange={(e) => setGroupTitle(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-3 text-sm font-semibold text-slate-900 outline-none focus:border-emerald-500 focus:bg-white focus:ring-4 focus:ring-emerald-500/10"
              />
            </div>

            <div className="rounded-xl border border-emerald-100 bg-emerald-50/70 p-3 text-xs text-emerald-900">
              <p className="font-bold">Included planning checklist ({selectedTemplate.items.length} items)</p>
              <p className="mt-1 text-emerald-800/80">
                We keep your new group at ₹0 spent until real payments happen—so totals stay
                accurate while you copy/paste planned items as you spend.
              </p>
            </div>

            <button
              type="submit"
              disabled={creating}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 py-3.5 text-sm font-bold text-white shadow-sm transition hover:from-emerald-700 hover:to-teal-700 disabled:opacity-60"
            >
              {creating && <Loader2 className="h-4 w-4 animate-spin" />}
              {creating ? 'Creating group...' : 'Create Group Now'}
            </button>
          </form>
        )}
      </Modal>
    </>
  );
}
