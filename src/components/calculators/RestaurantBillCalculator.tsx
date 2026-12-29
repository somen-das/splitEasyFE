'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import { ArrowRight, Check, Copy } from 'lucide-react';
import { formatINR } from '@/lib/format';
import { copyToClipboard } from '@/lib/clipboard';

const GST_PRESETS = [0, 5, 12, 18];
const TIP_PRESETS = [0, 5, 10, 15];

export function RestaurantBillCalculator() {
  const [subtotal, setSubtotal] = useState('2400');
  const [gstPct, setGstPct] = useState('5');
  const [tipPct, setTipPct] = useState('10');
  const [people, setPeople] = useState('4');
  const [copied, setCopied] = useState(false);

  const result = useMemo(() => {
    const base = Math.max(0, Number(subtotal) || 0);
    const gst = Math.max(0, Number(gstPct) || 0);
    const tip = Math.max(0, Number(tipPct) || 0);
    const count = Math.max(1, Math.floor(Number(people) || 1));

    const gstAmount = base * (gst / 100);
    const tipAmount = base * (tip / 100);
    const grandTotal = base + gstAmount + tipAmount;
    const perHead = grandTotal / count;

    return { base, gst, tip, count, gstAmount, tipAmount, grandTotal, perHead };
  }, [subtotal, gstPct, tipPct, people]);

  const handleCopy = async () => {
    const lines = [
      `*Restaurant Bill Split (${result.count} people)*`,
      `Food Subtotal: ${formatINR(result.base)}`,
      `GST (${result.gst}%): ${formatINR(result.gstAmount)}`,
      `Tip / Service (${result.tip}%): ${formatINR(result.tipAmount)}`,
      `Grand Total: *${formatINR(result.grandTotal)}*`,
      `Per Person: *${formatINR(result.perHead)}*`,
    ];
    const ok = await copyToClipboard(lines.join('\n'));
    if (ok) {
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-5">
      {/* Inputs */}
      <div className="space-y-5 rounded-3xl border border-slate-200/80 bg-white p-6 shadow-sm lg:col-span-3">
        <h2 className="text-lg font-extrabold text-slate-900">Bill Details</h2>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="rb-sub" className="mb-1.5 block text-sm font-semibold text-slate-700">
              Food &amp; Drinks Subtotal (₹)
            </label>
            <input
              id="rb-sub"
              type="number"
              min="0"
              value={subtotal}
              onChange={(e) => setSubtotal(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-3 text-base font-bold text-slate-900 outline-none focus:border-emerald-500 focus:bg-white focus:ring-4 focus:ring-emerald-500/10"
            />
          </div>
          <div>
            <label htmlFor="rb-people" className="mb-1.5 block text-sm font-semibold text-slate-700">
              Number of People
            </label>
            <input
              id="rb-people"
              type="number"
              min="1"
              max="100"
              value={people}
              onChange={(e) => setPeople(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-3 text-base font-bold text-slate-900 outline-none focus:border-emerald-500 focus:bg-white focus:ring-4 focus:ring-emerald-500/10"
            />
          </div>
        </div>

        <div>
          <div className="mb-2 flex items-center justify-between">
            <label htmlFor="rb-gst" className="text-sm font-semibold text-slate-700">
              GST (%)
            </label>
            <span className="text-xs font-medium text-slate-500">Most restaurants: 5%</span>
          </div>
          <div className="flex flex-wrap gap-2">
            {GST_PRESETS.map((preset) => (
              <button
                key={preset}
                type="button"
                onClick={() => setGstPct(String(preset))}
                className={`rounded-xl border px-3.5 py-2 text-xs font-bold transition ${
                  Number(gstPct) === preset
                    ? 'border-emerald-500 bg-emerald-600 text-white'
                    : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-emerald-50'
                }`}
              >
                {preset}%
              </button>
            ))}
            <input
              id="rb-gst"
              type="number"
              min="0"
              max="40"
              value={gstPct}
              onChange={(e) => setGstPct(e.target.value)}
              aria-label="Custom GST percentage"
              className="w-20 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-bold text-slate-900 outline-none focus:border-emerald-500 focus:bg-white"
            />
          </div>
        </div>

        <div>
          <div className="mb-2 flex items-center justify-between">
            <label htmlFor="rb-tip" className="text-sm font-semibold text-slate-700">
              Tip / Optional Service Charge (%)
            </label>
            <span className="text-xs font-medium text-slate-500">Voluntary</span>
          </div>
          <div className="flex flex-wrap gap-2">
            {TIP_PRESETS.map((preset) => (
              <button
                key={preset}
                type="button"
                onClick={() => setTipPct(String(preset))}
                className={`rounded-xl border px-3.5 py-2 text-xs font-bold transition ${
                  Number(tipPct) === preset
                    ? 'border-emerald-500 bg-emerald-600 text-white'
                    : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-emerald-50'
                }`}
              >
                {preset}%
              </button>
            ))}
            <input
              id="rb-tip"
              type="number"
              min="0"
              max="50"
              value={tipPct}
              onChange={(e) => setTipPct(e.target.value)}
              aria-label="Custom tip percentage"
              className="w-20 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-bold text-slate-900 outline-none focus:border-emerald-500 focus:bg-white"
            />
          </div>
        </div>
      </div>

      {/* Results */}
      <div className="space-y-4 lg:col-span-2">
        <div className="rounded-3xl bg-gradient-to-br from-emerald-600 to-teal-700 p-6 text-white shadow-lg shadow-emerald-900/15">
          <p className="text-xs font-bold uppercase tracking-wider text-emerald-100">
            Each Person Pays
          </p>
          <p className="mt-1 text-4xl font-extrabold tracking-tight">
            {formatINR(result.perHead)}
          </p>
          <p className="mt-1 text-xs text-emerald-100">
            Split equally across {result.count} {result.count === 1 ? 'person' : 'people'}
          </p>
        </div>

        <div className="rounded-3xl border border-slate-200/80 bg-white p-5 shadow-sm">
          <div className="space-y-2.5 text-sm">
            <div className="flex justify-between text-slate-600">
              <span>Food Subtotal</span>
              <span className="font-semibold text-slate-900">{formatINR(result.base)}</span>
            </div>
            <div className="flex justify-between text-slate-600">
              <span>GST ({result.gst}%)</span>
              <span className="font-semibold text-slate-900">{formatINR(result.gstAmount)}</span>
            </div>
            <div className="flex justify-between text-slate-600">
              <span>Tip / Service ({result.tip}%)</span>
              <span className="font-semibold text-slate-900">{formatINR(result.tipAmount)}</span>
            </div>
            <div className="flex justify-between border-t border-slate-100 pt-2.5 text-base font-extrabold text-slate-900">
              <span>Grand Total</span>
              <span className="text-emerald-700">{formatINR(result.grandTotal)}</span>
            </div>
          </div>

          <div className="mt-5 space-y-2">
            <button
              type="button"
              onClick={handleCopy}
              className="flex w-full items-center justify-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 py-2.5 text-sm font-bold text-emerald-800 transition hover:bg-emerald-100"
            >
              {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
              {copied ? 'Copied Bill!' : 'Copy WhatsApp Summary'}
            </button>
            <Link
              href="/login"
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-slate-900 py-2.5 text-sm font-bold text-white transition hover:bg-slate-800"
            >
              Save to Group on SplitEasy
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
