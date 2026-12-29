'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import { ArrowRight, Check, Copy, RotateCcw } from 'lucide-react';
import { formatINR } from '@/lib/format';
import { copyToClipboard } from '@/lib/clipboard';

export function TripBudgetCalculator() {
  const [groupSize, setGroupSize] = useState('4');
  const [days, setDays] = useState('3');
  const [hotel, setHotel] = useState('9600');
  const [food, setFood] = useState('6400');
  const [travel, setTravel] = useState('4200');
  const [activities, setActivities] = useState('3600');
  const [bufferPct, setBufferPct] = useState('10');
  const [copied, setCopied] = useState(false);

  const result = useMemo(() => {
    const people = Math.max(1, Math.floor(Number(groupSize) || 1));
    const numDays = Math.max(1, Math.floor(Number(days) || 1));
    const h = Math.max(0, Number(hotel) || 0);
    const f = Math.max(0, Number(food) || 0);
    const t = Math.max(0, Number(travel) || 0);
    const a = Math.max(0, Number(activities) || 0);
    const bufPct = Math.max(0, Math.min(50, Number(bufferPct) || 0));

    const subtotal = h + f + t + a;
    const buffer = Math.round(subtotal * (bufPct / 100) * 100) / 100;
    const total = subtotal + buffer;
    const perPerson = total / people;
    const perPersonPerDay = perPerson / numDays;

    const breakdown = [
      { label: 'Hotel / Stay', amount: h, color: 'bg-emerald-500' },
      { label: 'Food & Drinks', amount: f, color: 'bg-teal-500' },
      { label: 'Travel & Fuel', amount: t, color: 'bg-cyan-500' },
      { label: 'Activities', amount: a, color: 'bg-amber-500' },
      { label: `Buffer (${bufPct}%)`, amount: buffer, color: 'bg-slate-400' },
    ];

    return { people, numDays, subtotal, buffer, total, perPerson, perPersonPerDay, breakdown };
  }, [groupSize, days, hotel, food, travel, activities, bufferPct]);

  const handleCopy = async () => {
    const lines = [
      `*Trip Budget Estimate (${result.people} people · ${result.numDays} days)*`,
      `Hotel/Stay: ${formatINR(Number(hotel) || 0)}`,
      `Food: ${formatINR(Number(food) || 0)}`,
      `Travel: ${formatINR(Number(travel) || 0)}`,
      `Activities: ${formatINR(Number(activities) || 0)}`,
      `Buffer: ${formatINR(result.buffer)}`,
      `Total Trip Cost: *${formatINR(result.total)}*`,
      `Per Person: *${formatINR(result.perPerson)}* (${formatINR(result.perPersonPerDay)}/day)`,
    ];
    const ok = await copyToClipboard(lines.join('\n'));
    if (ok) {
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    }
  };

  const handleReset = () => {
    setGroupSize('4');
    setDays('3');
    setHotel('9600');
    setFood('6400');
    setTravel('4200');
    setActivities('3600');
    setBufferPct('10');
  };

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-5">
      {/* Inputs */}
      <div className="space-y-4 rounded-3xl border border-slate-200/80 bg-white p-6 shadow-sm lg:col-span-3">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-extrabold text-slate-900">Enter Trip Details</h2>
          <button
            type="button"
            onClick={handleReset}
            className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-semibold text-slate-500 transition hover:bg-slate-100 hover:text-slate-700"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Reset
          </button>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label htmlFor="tb-people" className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-slate-500">
              Group Size
            </label>
            <input
              id="tb-people"
              type="number"
              min="1"
              max="100"
              value={groupSize}
              onChange={(e) => setGroupSize(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm font-semibold text-slate-900 outline-none focus:border-emerald-500 focus:bg-white focus:ring-4 focus:ring-emerald-500/10"
            />
          </div>
          <div>
            <label htmlFor="tb-days" className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-slate-500">
              Number of Days
            </label>
            <input
              id="tb-days"
              type="number"
              min="1"
              max="60"
              value={days}
              onChange={(e) => setDays(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm font-semibold text-slate-900 outline-none focus:border-emerald-500 focus:bg-white focus:ring-4 focus:ring-emerald-500/10"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="tb-hotel" className="mb-1.5 block text-sm font-semibold text-slate-700">
              Hotel / Stay (Total ₹)
            </label>
            <input
              id="tb-hotel"
              type="number"
              min="0"
              value={hotel}
              onChange={(e) => setHotel(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm font-semibold text-slate-900 outline-none focus:border-emerald-500 focus:bg-white focus:ring-4 focus:ring-emerald-500/10"
            />
          </div>
          <div>
            <label htmlFor="tb-food" className="mb-1.5 block text-sm font-semibold text-slate-700">
              Food &amp; Drinks (Total ₹)
            </label>
            <input
              id="tb-food"
              type="number"
              min="0"
              value={food}
              onChange={(e) => setFood(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm font-semibold text-slate-900 outline-none focus:border-emerald-500 focus:bg-white focus:ring-4 focus:ring-emerald-500/10"
            />
          </div>
          <div>
            <label htmlFor="tb-travel" className="mb-1.5 block text-sm font-semibold text-slate-700">
              Travel, Fuel &amp; Tolls (Total ₹)
            </label>
            <input
              id="tb-travel"
              type="number"
              min="0"
              value={travel}
              onChange={(e) => setTravel(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm font-semibold text-slate-900 outline-none focus:border-emerald-500 focus:bg-white focus:ring-4 focus:ring-emerald-500/10"
            />
          </div>
          <div>
            <label htmlFor="tb-activities" className="mb-1.5 block text-sm font-semibold text-slate-700">
              Activities &amp; Tickets (Total ₹)
            </label>
            <input
              id="tb-activities"
              type="number"
              min="0"
              value={activities}
              onChange={(e) => setActivities(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm font-semibold text-slate-900 outline-none focus:border-emerald-500 focus:bg-white focus:ring-4 focus:ring-emerald-500/10"
            />
          </div>
        </div>

        <div>
          <div className="mb-1.5 flex items-center justify-between">
            <label htmlFor="tb-buffer" className="text-sm font-semibold text-slate-700">
              Emergency Buffer (%)
            </label>
            <span className="text-xs font-bold text-emerald-700">{bufferPct || 0}%</span>
          </div>
          <input
            id="tb-buffer"
            type="range"
            min="0"
            max="30"
            value={bufferPct}
            onChange={(e) => setBufferPct(e.target.value)}
            className="h-2 w-full cursor-pointer appearance-none rounded-lg bg-emerald-100 accent-emerald-600"
          />
          <p className="mt-1 text-[11px] text-slate-500">
            Covers unexpected parking, tips, medical supplies, or extra cab rides.
          </p>
        </div>
      </div>

      {/* Output */}
      <div className="space-y-4 lg:col-span-2">
        <div className="rounded-3xl bg-gradient-to-br from-emerald-600 to-teal-700 p-6 text-white shadow-lg shadow-emerald-900/15">
          <p className="text-xs font-bold uppercase tracking-wider text-emerald-100">
            Estimated Cost Per Person
          </p>
          <p className="mt-1 text-4xl font-extrabold tracking-tight">
            {formatINR(result.perPerson)}
          </p>
          <p className="mt-1 text-xs text-emerald-100">
            {formatINR(result.perPersonPerDay)} per person / day · {result.people}{' '}
            {result.people === 1 ? 'traveler' : 'travelers'}
          </p>

          <div className="mt-5 grid grid-cols-2 gap-3 rounded-2xl bg-white/15 p-3.5 backdrop-blur">
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-wide text-emerald-100">
                Total Trip Budget
              </p>
              <p className="text-base font-extrabold">{formatINR(result.total)}</p>
            </div>
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-wide text-emerald-100">
                Buffer Included
              </p>
              <p className="text-base font-extrabold">{formatINR(result.buffer)}</p>
            </div>
          </div>
        </div>

        <div className="rounded-3xl border border-slate-200/80 bg-white p-5 shadow-sm">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
            Cost Breakdown
          </h3>

          {/* Stacked Bar */}
          <div className="mt-3 flex h-3 w-full overflow-hidden rounded-full bg-slate-100">
            {result.breakdown.map((item) => {
              const pct = result.total > 0 ? (item.amount / result.total) * 100 : 0;
              if (pct <= 0) return null;
              return (
                <div
                  key={item.label}
                  className={item.color}
                  style={{ width: `${pct}%` }}
                  title={`${item.label}: ${formatINR(item.amount)}`}
                />
              );
            })}
          </div>

          <div className="mt-4 space-y-2.5 text-sm">
            {result.breakdown.map((item) => (
              <div key={item.label} className="flex items-center justify-between gap-2">
                <span className="flex items-center gap-2 text-slate-600">
                  <span className={`h-2.5 w-2.5 rounded-full ${item.color}`} />
                  {item.label}
                </span>
                <span className="font-bold text-slate-900">
                  {formatINR(item.amount / result.people)}
                  <span className="ml-1 text-[11px] font-normal text-slate-400">/head</span>
                </span>
              </div>
            ))}
          </div>

          <div className="mt-5 space-y-2">
            <button
              type="button"
              onClick={handleCopy}
              className="flex w-full items-center justify-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 py-2.5 text-sm font-bold text-emerald-800 transition hover:bg-emerald-100"
            >
              {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
              {copied ? 'Copied Summary!' : 'Copy WhatsApp Budget'}
            </button>
            <Link
              href="/login"
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-slate-900 py-2.5 text-sm font-bold text-white transition hover:bg-slate-800"
            >
              Track Real Trip Bills
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
