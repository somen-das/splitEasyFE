'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import {
  AlertTriangle,
  ArrowRight,
  Check,
  CheckCircle2,
  Copy,
  HeartPulse,
  ShieldCheck,
  Sparkles,
  Wallet,
} from 'lucide-react';
import { formatINR } from '@/lib/format';
import { copyToClipboard } from '@/lib/clipboard';

type PlanMode = 'balanced' | 'aggressive' | 'starter' | 'custom';
type LivingSetup = 'parents' | 'shared' | 'solo';

const SALARY_PRESETS = [15000, 25000, 40000, 60000, 100000, 150000];

const PLAN_CONFIG: Record<
  Exclude<PlanMode, 'custom'>,
  { label: string; subtitle: string; needs: number; wants: number; savings: number }
> = {
  balanced: {
    label: '50 / 30 / 20 Balanced',
    subtitle: 'Best everyday balance between bills, lifestyle & wealth',
    needs: 50,
    wants: 30,
    savings: 20,
  },
  aggressive: {
    label: '45 / 20 / 35 High Savings',
    subtitle: 'Build wealth & emergency fund faster',
    needs: 45,
    wants: 20,
    savings: 35,
  },
  starter: {
    label: '60 / 20 / 20 Starter',
    subtitle: 'Ideal for early career or high-rent metro cities',
    needs: 60,
    wants: 20,
    savings: 20,
  },
};

const SALARY_SLABS = [
  {
    salary: 15000,
    needsPct: 60,
    wantsPct: 20,
    savePct: 20,
    focus: 'Prioritize essentials, build a 3-month starter buffer first, and keep fixed rent low.',
  },
  {
    salary: 25000,
    needsPct: 55,
    wantsPct: 25,
    savePct: 20,
    focus: 'Cover basic health insurance + RD/liquid emergency fund before lifestyle upgrades.',
  },
  {
    salary: 40000,
    needsPct: 50,
    wantsPct: 30,
    savePct: 20,
    focus: 'Split savings across emergency fund, index SIP, and a dedicated annual travel fund.',
  },
  {
    salary: 60000,
    needsPct: 50,
    wantsPct: 25,
    savePct: 25,
    focus: 'Keep rent + EMI under ₹20k–₹24k; lock 6 months of expenses and step up SIPs yearly.',
  },
  {
    salary: 100000,
    needsPct: 45,
    wantsPct: 25,
    savePct: 30,
    focus: 'Avoid lifestyle creep—automate SIPs on salary day, maintain term + family health cover.',
  },
  {
    salary: 150000,
    needsPct: 40,
    wantsPct: 25,
    savePct: 35,
    focus: 'Target 9–12 months buffer, diversify equity/debt/tax saving, and enjoy guilt-free hobbies.',
  },
];

function getLivingSplits(setup: LivingSetup): {
  housingShare: number;
  foodShare: number;
  commuteShare: number;
  billsShare: number;
  healthShare: number;
} {
  if (setup === 'parents') {
    return {
      housingShare: 0.25, // family contribution
      foodShare: 0.3,
      commuteShare: 0.18,
      billsShare: 0.12,
      healthShare: 0.15,
    };
  }
  if (setup === 'shared') {
    return {
      housingShare: 0.44,
      foodShare: 0.25,
      commuteShare: 0.11,
      billsShare: 0.1,
      healthShare: 0.1,
    };
  }
  return {
    housingShare: 0.48,
    foodShare: 0.24,
    commuteShare: 0.09,
    billsShare: 0.1,
    healthShare: 0.09,
  };
}

export function SalaryBudgetCalculator() {
  const [salaryInput, setSalaryInput] = useState('40000');
  const [planMode, setPlanMode] = useState<PlanMode>('balanced');
  const [customNeeds, setCustomNeeds] = useState('50');
  const [customWants, setCustomWants] = useState('30');
  const [customSavings, setCustomSavings] = useState('20');
  const [livingSetup, setLivingSetup] = useState<LivingSetup>('shared');
  const [currentEmergency, setCurrentEmergency] = useState('20000');
  const [emergencyMonths, setEmergencyMonths] = useState('6');
  const [fixedRentEmi, setFixedRentEmi] = useState('');
  const [copied, setCopied] = useState(false);

  const calc = useMemo(() => {
    const salary = Math.max(0, Number(salaryInput) || 0);

    let needsPct = 50;
    let wantsPct = 30;
    let savingsPct = 20;

    if (planMode === 'custom') {
      const n = Math.max(0, Number(customNeeds) || 0);
      const w = Math.max(0, Number(customWants) || 0);
      const s = Math.max(0, Number(customSavings) || 0);
      const sum = n + w + s;
      if (sum > 0) {
        needsPct = (n / sum) * 100;
        wantsPct = (w / sum) * 100;
        savingsPct = (s / sum) * 100;
      }
    } else {
      needsPct = PLAN_CONFIG[planMode].needs;
      wantsPct = PLAN_CONFIG[planMode].wants;
      savingsPct = PLAN_CONFIG[planMode].savings;
    }

    const customSum =
      (Number(customNeeds) || 0) + (Number(customWants) || 0) + (Number(customSavings) || 0);

    const needsAmt = (salary * needsPct) / 100;
    const wantsAmt = (salary * wantsPct) / 100;
    const savingsAmt = (salary * savingsPct) / 100;

    const livingSplit = getLivingSplits(livingSetup);
    const needsBreakdown = [
      {
        label: livingSetup === 'parents' ? 'Family Contribution' : 'Rent / Housing',
        amount: needsAmt * livingSplit.housingShare,
      },
      { label: 'Food & Groceries', amount: needsAmt * livingSplit.foodShare },
      { label: 'Travel & Commute', amount: needsAmt * livingSplit.commuteShare },
      { label: 'Bills, Mobile & WiFi', amount: needsAmt * livingSplit.billsShare },
      { label: 'Health & Insurance Buffer', amount: needsAmt * livingSplit.healthShare },
    ];

    const wantsBreakdown = [
      { label: 'Dining Out & Weekend Cafes', amount: wantsAmt * 0.35 },
      { label: 'Travel, Movies & Subscriptions', amount: wantsAmt * 0.25 },
      { label: 'Shopping, Gadgets & Hobbies', amount: wantsAmt * 0.25 },
      { label: 'Gifts, Family Treats & Self-Care', amount: wantsAmt * 0.15 },
    ];

    const monthsTarget = Math.max(3, Math.min(12, Number(emergencyMonths) || 6));
    const savedEmergency = Math.max(0, Number(currentEmergency) || 0);
    const emergencyTarget = needsAmt * monthsTarget;
    const emergencyGap = Math.max(0, emergencyTarget - savedEmergency);
    const emergencyFilled = emergencyTarget > 0 && savedEmergency >= emergencyTarget;

    // Allocate savings smartly depending on whether emergency fund is complete
    const emergencyMonthly = emergencyFilled ? 0 : savingsAmt * 0.4;
    const investMonthly = emergencyFilled ? savingsAmt * 0.8 : savingsAmt * 0.45;
    const shortTermGoalMonthly = emergencyFilled ? savingsAmt * 0.2 : savingsAmt * 0.15;

    const monthsToEmergency =
      emergencyFilled || emergencyMonthly <= 0
        ? 0
        : Math.ceil(emergencyGap / emergencyMonthly);
    const emergencyPct =
      emergencyTarget > 0 ? Math.min(100, (savedEmergency / emergencyTarget) * 100) : 0;

    const rentEmiValue = Math.max(0, Number(fixedRentEmi) || 0);
    const rentEmiPct = salary > 0 && rentEmiValue > 0 ? (rentEmiValue / salary) * 100 : 0;

    let commitmentStatus: 'none' | 'healthy' | 'caution' | 'high' = 'none';
    if (rentEmiValue > 0 && salary > 0) {
      if (rentEmiPct <= 35) commitmentStatus = 'healthy';
      else if (rentEmiPct <= 50) commitmentStatus = 'caution';
      else commitmentStatus = 'high';
    }

    const personalizedTips: string[] = [];
    if (livingSetup === 'parents') {
      personalizedTips.push(
        'With lower housing overhead, direct your extra cushion into building a 6-month emergency fund and starting index SIPs early.'
      );
    } else if (livingSetup === 'shared') {
      personalizedTips.push(
        'Keep shared flat rent, WiFi, and maid bills transparent inside a monthly SplitEasy group so nothing slips past payday.'
      );
    } else {
      personalizedTips.push(
        'Prioritize a standalone health insurance policy alongside your emergency fund before taking on new EMIs.'
      );
    }

    if (salary <= 25000) {
      personalizedTips.push(
        'Start small and consistent—automating even ₹2,000–₹4,000 on salary day builds habit while you grow your income.'
      );
    } else if (salary <= 60000) {
      personalizedTips.push(
        'Keep 100% of your wants guilt-free inside your limit; review unused OTT or food-delivery subscriptions every 3 months.'
      );
    } else {
      personalizedTips.push(
        'Whenever you get a raise or bonus, step up your SIP by at least 50% of the increment to avoid silent lifestyle creep.'
      );
    }

    personalizedTips.push(
      'Follow the Pay-Yourself-First rule: transfer your savings & emergency share on Day 1 of salary credit, then spend what remains.'
    );

    return {
      salary,
      needsPct,
      wantsPct,
      savingsPct,
      customSum,
      needsAmt,
      wantsAmt,
      savingsAmt,
      annualWealth: savingsAmt * 12,
      needsBreakdown,
      wantsBreakdown,
      monthsTarget,
      savedEmergency,
      emergencyTarget,
      emergencyGap,
      emergencyFilled,
      emergencyMonthly,
      investMonthly,
      shortTermGoalMonthly,
      monthsToEmergency,
      emergencyPct,
      rentEmiValue,
      rentEmiPct,
      commitmentStatus,
      personalizedTips,
    };
  }, [
    salaryInput,
    planMode,
    customNeeds,
    customWants,
    customSavings,
    livingSetup,
    currentEmergency,
    emergencyMonths,
    fixedRentEmi,
  ]);

  const handleCopy = async () => {
    const lines = [
      `*Salary Budget Plan — ${formatINR(calc.salary)} / month*`,
      `Split: Needs ${Math.round(calc.needsPct)}% · Wants ${Math.round(calc.wantsPct)}% · Savings ${Math.round(calc.savingsPct)}%`,
      '',
      `1. Needs (Essentials): *${formatINR(calc.needsAmt)}*`,
      `2. Wants (Balanced Life): *${formatINR(calc.wantsAmt)}*`,
      `3. Savings & Future: *${formatINR(calc.savingsAmt)}* (${formatINR(calc.annualWealth)}/yr)`,
      `   • Emergency Fund: ${formatINR(calc.emergencyMonthly)}/mo`,
      `   • Long-Term SIP/Invest: ${formatINR(calc.investMonthly)}/mo`,
      `   • Short-Term Goals: ${formatINR(calc.shortTermGoalMonthly)}/mo`,
      '',
      `Emergency Target (${calc.monthsTarget} mo): *${formatINR(calc.emergencyTarget)}*`,
      calc.emergencyFilled
        ? 'Status: Emergency fund complete!'
        : `Est. time to complete: ~${calc.monthsToEmergency} months`,
    ];
    const ok = await copyToClipboard(lines.join('\n'));
    if (ok) {
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <div className="space-y-8">
      {/* Main Interactive Calculator Grid */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-5">
        {/* Inputs */}
        <div className="space-y-5 rounded-3xl border border-slate-200/80 bg-white p-6 shadow-sm lg:col-span-3">
          <div>
            <h2 className="text-lg font-extrabold text-slate-900">Your Monthly Salary Details</h2>
            <p className="mt-0.5 text-xs text-slate-500">
              Enter your in-hand salary to get a balanced spend, savings &amp; emergency plan.
            </p>
          </div>

          {/* Salary Input + Presets */}
          <div>
            <label htmlFor="sal-amount" className="mb-1.5 block text-sm font-semibold text-slate-700">
              Monthly In-Hand Salary (₹)
            </label>
            <input
              id="sal-amount"
              type="number"
              min="0"
              step="500"
              value={salaryInput}
              onChange={(e) => setSalaryInput(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-lg font-extrabold text-slate-900 outline-none focus:border-emerald-500 focus:bg-white focus:ring-4 focus:ring-emerald-500/10"
            />
            <div className="mt-2.5 flex flex-wrap gap-1.5">
              {SALARY_PRESETS.map((preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => setSalaryInput(String(preset))}
                  className={`rounded-full border px-3 py-1 text-xs font-bold transition ${
                    Number(salaryInput) === preset
                      ? 'border-emerald-600 bg-emerald-600 text-white'
                      : 'border-emerald-200 bg-emerald-50 text-emerald-800 hover:bg-emerald-100'
                  }`}
                >
                  {formatINR(preset)}
                </button>
              ))}
            </div>
          </div>

          {/* Plan Mode Selector */}
          <div>
            <span className="mb-2 block text-sm font-semibold text-slate-700">
              Budget Split Formula
            </span>
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              {(Object.keys(PLAN_CONFIG) as Exclude<PlanMode, 'custom'>[]).map((key) => {
                const cfg = PLAN_CONFIG[key];
                const active = planMode === key;
                return (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setPlanMode(key)}
                    className={`rounded-2xl border p-3 text-left transition ${
                      active
                        ? 'border-emerald-500 bg-emerald-50 ring-2 ring-emerald-500/15'
                        : 'border-slate-200 bg-slate-50/70 hover:bg-slate-50'
                    }`}
                  >
                    <p className="text-xs font-extrabold text-slate-900">{cfg.label}</p>
                    <p className="mt-0.5 text-[11px] text-slate-500">{cfg.subtitle}</p>
                  </button>
                );
              })}
              <button
                type="button"
                onClick={() => setPlanMode('custom')}
                className={`rounded-2xl border p-3 text-left transition ${
                  planMode === 'custom'
                    ? 'border-emerald-500 bg-emerald-50 ring-2 ring-emerald-500/15'
                    : 'border-slate-200 bg-slate-50/70 hover:bg-slate-50'
                }`}
              >
                <p className="text-xs font-extrabold text-slate-900">Custom % Split</p>
                <p className="mt-0.5 text-[11px] text-slate-500">
                  Set your own Needs / Wants / Savings ratio
                </p>
              </button>
            </div>

            {planMode === 'custom' && (
              <div className="mt-3 space-y-2 rounded-2xl border border-emerald-100 bg-emerald-50/40 p-3.5">
                <div className="grid grid-cols-3 gap-2.5">
                  <div>
                    <label htmlFor="c-needs" className="mb-1 block text-[11px] font-bold text-slate-600">
                      Needs %
                    </label>
                    <input
                      id="c-needs"
                      type="number"
                      min="0"
                      max="100"
                      value={customNeeds}
                      onChange={(e) => setCustomNeeds(e.target.value)}
                      className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-2 text-sm font-bold text-slate-900 outline-none focus:border-emerald-500"
                    />
                  </div>
                  <div>
                    <label htmlFor="c-wants" className="mb-1 block text-[11px] font-bold text-slate-600">
                      Wants %
                    </label>
                    <input
                      id="c-wants"
                      type="number"
                      min="0"
                      max="100"
                      value={customWants}
                      onChange={(e) => setCustomWants(e.target.value)}
                      className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-2 text-sm font-bold text-slate-900 outline-none focus:border-emerald-500"
                    />
                  </div>
                  <div>
                    <label htmlFor="c-save" className="mb-1 block text-[11px] font-bold text-slate-600">
                      Savings %
                    </label>
                    <input
                      id="c-save"
                      type="number"
                      min="0"
                      max="100"
                      value={customSavings}
                      onChange={(e) => setCustomSavings(e.target.value)}
                      className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-2 text-sm font-bold text-slate-900 outline-none focus:border-emerald-500"
                    />
                  </div>
                </div>
                {calc.customSum !== 100 && (
                  <p className="text-[11px] font-medium text-amber-800">
                    Total is {calc.customSum}% — ratios are normalized automatically to 100%.
                  </p>
                )}
              </div>
            )}
          </div>

          {/* Living Setup */}
          <div>
            <span className="mb-2 block text-sm font-semibold text-slate-700">Living Setup</span>
            <div className="grid grid-cols-3 gap-2">
              {[
                { key: 'parents' as const, label: 'With Parents' },
                { key: 'shared' as const, label: 'PG / Shared Flat' },
                { key: 'solo' as const, label: 'Solo / Family' },
              ].map((opt) => (
                <button
                  key={opt.key}
                  type="button"
                  onClick={() => setLivingSetup(opt.key)}
                  className={`rounded-xl border py-2.5 px-2 text-xs font-bold transition ${
                    livingSetup === opt.key
                      ? 'border-emerald-600 bg-emerald-600 text-white'
                      : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-emerald-50'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          {/* Emergency Fund & Rent/EMI Health Inputs */}
          <div className="grid grid-cols-1 gap-4 border-t border-slate-100 pt-4 sm:grid-cols-3">
            <div>
              <label htmlFor="sal-em-cur" className="mb-1.5 block text-xs font-bold text-slate-700">
                Emergency Saved (₹)
              </label>
              <input
                id="sal-em-cur"
                type="number"
                min="0"
                value={currentEmergency}
                onChange={(e) => setCurrentEmergency(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm font-semibold text-slate-900 outline-none focus:border-emerald-500 focus:bg-white"
              />
            </div>
            <div>
              <label htmlFor="sal-em-mo" className="mb-1.5 block text-xs font-bold text-slate-700">
                Safety Target (Months)
              </label>
              <select
                id="sal-em-mo"
                value={emergencyMonths}
                onChange={(e) => setEmergencyMonths(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm font-semibold text-slate-900 outline-none focus:border-emerald-500 focus:bg-white"
              >
                <option value="3">3 Months (Starter)</option>
                <option value="6">6 Months (Recommended)</option>
                <option value="9">9 Months (Extra Safe)</option>
                <option value="12">12 Months (Family / Solo)</option>
              </select>
            </div>
            <div>
              <label htmlFor="sal-emi" className="mb-1.5 block text-xs font-bold text-slate-700">
                Actual Rent + EMI (₹)
              </label>
              <input
                id="sal-emi"
                type="number"
                min="0"
                placeholder="Optional check"
                value={fixedRentEmi}
                onChange={(e) => setFixedRentEmi(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm font-semibold text-slate-900 outline-none focus:border-emerald-500 focus:bg-white"
              />
            </div>
          </div>

          {/* Rent / EMI Health Indicator */}
          {calc.commitmentStatus !== 'none' && (
            <div
              className={`flex items-start gap-2.5 rounded-2xl border px-4 py-3 text-xs leading-relaxed ${
                calc.commitmentStatus === 'healthy'
                  ? 'border-emerald-200 bg-emerald-50 text-emerald-900'
                  : calc.commitmentStatus === 'caution'
                    ? 'border-amber-200 bg-amber-50 text-amber-900'
                    : 'border-rose-200 bg-rose-50 text-rose-900'
              }`}
            >
              {calc.commitmentStatus === 'healthy' ? (
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
              ) : (
                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
              )}
              <p>
                Your Rent + EMI is <strong>{calc.rentEmiPct.toFixed(1)}%</strong> of salary (
                {formatINR(calc.rentEmiValue)}).{' '}
                {calc.commitmentStatus === 'healthy'
                  ? 'Healthy! Keeping fixed commitments under 35% gives you strong breathing room.'
                  : calc.commitmentStatus === 'caution'
                    ? 'Manageable, but avoid adding new EMIs until your income grows or an EMI ends.'
                    : 'High fixed burden! Keeping Rent + EMI above 50% squeezes savings and peace of mind—consider refinancing or sharing rent.'}
              </p>
            </div>
          )}
        </div>

        {/* Hero Summary & Emergency Card */}
        <div className="space-y-4 lg:col-span-2">
          <div className="rounded-3xl bg-gradient-to-br from-emerald-600 to-teal-700 p-6 text-white shadow-lg shadow-emerald-900/15">
            <p className="text-xs font-bold uppercase tracking-wider text-emerald-100">
              Monthly Savings &amp; Future
            </p>
            <p className="mt-1 text-4xl font-extrabold tracking-tight">
              {formatINR(calc.savingsAmt)}
            </p>
            <p className="mt-1 text-xs text-emerald-100">
              Builds <strong>{formatINR(calc.annualWealth)}</strong> per year (before investment
              returns)
            </p>

            {/* 3-Bucket Visual Bar */}
            <div className="mt-5 flex h-3 w-full overflow-hidden rounded-full bg-white/20">
              <div
                className="bg-white"
                style={{ width: `${calc.needsPct}%` }}
                title={`Needs ${calc.needsPct.toFixed(0)}%`}
              />
              <div
                className="bg-amber-300"
                style={{ width: `${calc.wantsPct}%` }}
                title={`Wants ${calc.wantsPct.toFixed(0)}%`}
              />
              <div
                className="bg-teal-200"
                style={{ width: `${calc.savingsPct}%` }}
                title={`Savings ${calc.savingsPct.toFixed(0)}%`}
              />
            </div>

            <div className="mt-3 grid grid-cols-3 gap-2 text-center text-[11px]">
              <div className="rounded-xl bg-white/15 p-2">
                <p className="text-emerald-100">Needs ({Math.round(calc.needsPct)}%)</p>
                <p className="font-extrabold">{formatINR(calc.needsAmt)}</p>
              </div>
              <div className="rounded-xl bg-white/15 p-2">
                <p className="text-emerald-100">Wants ({Math.round(calc.wantsPct)}%)</p>
                <p className="font-extrabold">{formatINR(calc.wantsAmt)}</p>
              </div>
              <div className="rounded-xl bg-white/15 p-2">
                <p className="text-emerald-100">Save ({Math.round(calc.savingsPct)}%)</p>
                <p className="font-extrabold">{formatINR(calc.savingsAmt)}</p>
              </div>
            </div>
          </div>

          {/* Emergency Fund Progress Card */}
          <div className="rounded-3xl border border-slate-200/80 bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between gap-2">
              <h3 className="inline-flex items-center gap-1.5 text-sm font-extrabold text-slate-900">
                <ShieldCheck className="h-4 w-4 text-emerald-600" />
                Emergency Fund Goal
              </h3>
              <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-bold text-emerald-800">
                {calc.monthsTarget} mo
              </span>
            </div>

            <p className="mt-2 text-2xl font-extrabold text-slate-900">
              {formatINR(calc.emergencyTarget)}
            </p>
            <p className="text-xs text-slate-500">
              {calc.monthsTarget} × {formatINR(calc.needsAmt)} monthly essential needs
            </p>

            <div className="mt-3 h-2.5 w-full overflow-hidden rounded-full bg-emerald-100">
              <div
                className="h-full rounded-full bg-gradient-to-r from-emerald-500 to-teal-500 transition-all"
                style={{ width: `${calc.emergencyPct}%` }}
              />
            </div>

            <div className="mt-2 flex items-center justify-between text-xs">
              <span className="font-semibold text-slate-600">
                Saved: {formatINR(calc.savedEmergency)} ({calc.emergencyPct.toFixed(0)}%)
              </span>
              <span className="font-bold text-emerald-700">
                {calc.emergencyFilled ? 'Complete!' : `Gap: ${formatINR(calc.emergencyGap)}`}
              </span>
            </div>

            <p className="mt-3 rounded-xl bg-slate-50 p-2.5 text-[11px] leading-relaxed text-slate-600">
              {calc.emergencyFilled
                ? 'Your emergency fund is fully stocked! Keep it in a liquid FD/savings account and redirect 80% of monthly savings into long-term SIPs.'
                : calc.monthsToEmergency > 0
                  ? `Putting ${formatINR(calc.emergencyMonthly)}/month toward emergency fills your safety net in ~${calc.monthsToEmergency} month${calc.monthsToEmergency === 1 ? '' : 's'}.`
                  : 'Increase your savings percentage to start building your emergency cushion.'}
            </p>

            <button
              type="button"
              onClick={handleCopy}
              className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 py-2.5 text-sm font-bold text-emerald-800 transition hover:bg-emerald-100"
            >
              {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
              {copied ? 'Copied Salary Plan!' : 'Copy WhatsApp Plan'}
            </button>
          </div>
        </div>
      </div>

      {/* Exact Monthly Spending & Savings Blueprint */}
      <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
        <section className="rounded-3xl border border-slate-200/80 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <h3 className="inline-flex items-center gap-1.5 text-sm font-extrabold text-slate-900">
              <Wallet className="h-4 w-4 text-emerald-600" />
              Needs ({Math.round(calc.needsPct)}%)
            </h3>
            <span className="text-sm font-extrabold text-emerald-700">
              {formatINR(calc.needsAmt)}
            </span>
          </div>
          <p className="mt-1 text-[11px] text-slate-500">Essential monthly living costs</p>
          <div className="mt-4 divide-y divide-slate-100 text-xs">
            {calc.needsBreakdown.map((item) => (
              <div key={item.label} className="flex items-center justify-between py-2.5">
                <span className="text-slate-600">{item.label}</span>
                <span className="font-bold text-slate-900">{formatINR(item.amount)}</span>
              </div>
            ))}
          </div>
        </section>

        <section className="rounded-3xl border border-slate-200/80 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <h3 className="inline-flex items-center gap-1.5 text-sm font-extrabold text-slate-900">
              <HeartPulse className="h-4 w-4 text-amber-500" />
              Wants ({Math.round(calc.wantsPct)}%)
            </h3>
            <span className="text-sm font-extrabold text-amber-600">
              {formatINR(calc.wantsAmt)}
            </span>
          </div>
          <p className="mt-1 text-[11px] text-slate-500">Guilt-free spending for a balanced life</p>
          <div className="mt-4 divide-y divide-slate-100 text-xs">
            {calc.wantsBreakdown.map((item) => (
              <div key={item.label} className="flex items-center justify-between py-2.5">
                <span className="text-slate-600">{item.label}</span>
                <span className="font-bold text-slate-900">{formatINR(item.amount)}</span>
              </div>
            ))}
          </div>
        </section>

        <section className="rounded-3xl border border-emerald-200 bg-emerald-50/50 p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <h3 className="inline-flex items-center gap-1.5 text-sm font-extrabold text-slate-900">
              <Sparkles className="h-4 w-4 text-teal-600" />
              Savings ({Math.round(calc.savingsPct)}%)
            </h3>
            <span className="text-sm font-extrabold text-teal-700">
              {formatINR(calc.savingsAmt)}
            </span>
          </div>
          <p className="mt-1 text-[11px] text-slate-600">
            {calc.emergencyFilled
              ? 'Emergency full — focus on wealth growth'
              : 'Split between safety & growth'}
          </p>
          <div className="mt-4 divide-y divide-emerald-100 text-xs">
            <div className="flex items-center justify-between py-2.5">
              <span className="text-slate-700">Emergency Fund (Liquid/FD)</span>
              <span className="font-bold text-slate-900">{formatINR(calc.emergencyMonthly)}</span>
            </div>
            <div className="flex items-center justify-between py-2.5">
              <span className="text-slate-700">Long-Term (SIP / PPF / Index)</span>
              <span className="font-bold text-slate-900">{formatINR(calc.investMonthly)}</span>
            </div>
            <div className="flex items-center justify-between py-2.5">
              <span className="text-slate-700">Short-Term Goals (Trips / Tech)</span>
              <span className="font-bold text-slate-900">
                {formatINR(calc.shortTermGoalMonthly)}
              </span>
            </div>
          </div>
        </section>
      </div>

      {/* Personalized Balanced-Life Tips */}
      <section className="rounded-3xl border border-emerald-100 bg-white p-6 shadow-sm">
        <h3 className="text-lg font-extrabold text-slate-900">
          Balanced-Life Checklist for {formatINR(calc.salary)}/month
        </h3>
        <ul className="mt-3 space-y-2.5 text-sm text-slate-700">
          {calc.personalizedTips.map((tip) => (
            <li key={tip} className="flex items-start gap-2.5">
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
              <span>{tip}</span>
            </li>
          ))}
        </ul>
      </section>

      {/* Salary-Wise Ready Guide Table */}
      <section className="rounded-3xl border border-slate-200/80 bg-white p-6 shadow-sm">
        <h3 className="text-lg font-extrabold text-slate-900">
          Salary-Wise Money Management Guide (India)
        </h3>
        <p className="mt-1 text-xs text-slate-500">
          Tap any row to load that salary straight into the calculator above.
        </p>

        <div className="mt-4 overflow-x-auto">
          <table className="w-full min-w-[640px] border-collapse overflow-hidden rounded-2xl border border-slate-200 text-left text-xs sm:text-sm">
            <thead className="bg-emerald-50 text-emerald-950">
              <tr>
                <th className="border-b border-emerald-100 px-3.5 py-2.5 font-bold">Salary / mo</th>
                <th className="border-b border-emerald-100 px-3.5 py-2.5 font-bold">Needs</th>
                <th className="border-b border-emerald-100 px-3.5 py-2.5 font-bold">Wants</th>
                <th className="border-b border-emerald-100 px-3.5 py-2.5 font-bold">Savings</th>
                <th className="border-b border-emerald-100 px-3.5 py-2.5 font-bold">
                  6-Mo Emergency
                </th>
                <th className="border-b border-emerald-100 px-3.5 py-2.5 font-bold">
                  Practical Focus
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {SALARY_SLABS.map((row) => {
                const needs = (row.salary * row.needsPct) / 100;
                const wants = (row.salary * row.wantsPct) / 100;
                const save = (row.salary * row.savePct) / 100;
                const em6 = needs * 6;
                const selected = Number(salaryInput) === row.salary;

                return (
                  <tr
                    key={row.salary}
                    onClick={() => setSalaryInput(String(row.salary))}
                    className={`cursor-pointer transition hover:bg-emerald-50/70 ${
                      selected ? 'bg-emerald-50/90' : 'bg-white'
                    }`}
                  >
                    <td className="px-3.5 py-3 font-extrabold text-emerald-800">
                      {formatINR(row.salary)}
                    </td>
                    <td className="px-3.5 py-3 text-slate-700">
                      {formatINR(needs)} ({row.needsPct}%)
                    </td>
                    <td className="px-3.5 py-3 text-slate-700">
                      {formatINR(wants)} ({row.wantsPct}%)
                    </td>
                    <td className="px-3.5 py-3 font-bold text-slate-900">
                      {formatINR(save)} ({row.savePct}%)
                    </td>
                    <td className="px-3.5 py-3 text-slate-700">{formatINR(em6)}</td>
                    <td className="max-w-xs px-3.5 py-3 text-xs text-slate-600">{row.focus}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        <div className="mt-5 flex flex-wrap gap-3">
          <Link
            href="/calculators/roommate-rent-splitter"
            className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-4 py-2.5 text-xs font-bold text-white hover:bg-slate-800"
          >
            Split Shared Flat Bills
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
          <Link
            href="/calculators/trip-budget-splitter"
            className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-xs font-bold text-emerald-800 hover:bg-emerald-100"
          >
            Plan a Balanced Trip Budget
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </section>
    </div>
  );
}
