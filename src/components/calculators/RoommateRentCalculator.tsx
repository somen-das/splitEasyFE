'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import { ArrowRight, Check, Copy, Plus, Trash2 } from 'lucide-react';
import { formatINR } from '@/lib/format';
import { copyToClipboard } from '@/lib/clipboard';

interface RoommateRow {
  id: number;
  name: string;
  sqft: string;
}

export function RoommateRentCalculator() {
  const [splitMode, setSplitMode] = useState<'equal' | 'room-size'>('room-size');
  const [rent, setRent] = useState('30000');
  const [electricity, setElectricity] = useState('3000');
  const [wifi, setWifi] = useState('900');
  const [maid, setMaid] = useState('4500');
  const [other, setOther] = useState('1500');
  const [roommates, setRoommates] = useState<RoommateRow[]>([
    { id: 1, name: 'Master Room', sqft: '180' },
    { id: 2, name: 'Room 2', sqft: '120' },
    { id: 3, name: 'Room 3', sqft: '100' },
  ]);
  const [copied, setCopied] = useState(false);

  const addRoommate = () => {
    const nextId = roommates.reduce((max, r) => Math.max(max, r.id), 0) + 1;
    setRoommates((prev) => [...prev, { id: nextId, name: `Room ${prev.length + 1}`, sqft: '120' }]);
  };

  const removeRoommate = (id: number) => {
    if (roommates.length <= 2) return;
    setRoommates((prev) => prev.filter((r) => r.id !== id));
  };

  const updateRoommate = (id: number, field: 'name' | 'sqft', value: string) => {
    setRoommates((prev) => prev.map((r) => (r.id === id ? { ...r, [field]: value } : r)));
  };

  const result = useMemo(() => {
    const totalRent = Math.max(0, Number(rent) || 0);
    const totalUtilities =
      Math.max(0, Number(electricity) || 0) +
      Math.max(0, Number(wifi) || 0) +
      Math.max(0, Number(maid) || 0) +
      Math.max(0, Number(other) || 0);
    const grandTotal = totalRent + totalUtilities;

    const count = roommates.length;
    const totalSqft = roommates.reduce((s, r) => s + Math.max(0, Number(r.sqft) || 0), 0);
    const utilityPerPerson = count > 0 ? totalUtilities / count : 0;

    const shares = roommates.map((r) => {
      const area = Math.max(0, Number(r.sqft) || 0);
      const rentPct =
        splitMode === 'equal' || totalSqft <= 0 ? 1 / count : area / totalSqft;
      const rentShare = totalRent * rentPct;
      return {
        id: r.id,
        name: r.name.trim() || 'Roommate',
        area,
        rentPct: rentPct * 100,
        rentShare,
        utilityShare: utilityPerPerson,
        totalShare: rentShare + utilityPerPerson,
      };
    });

    return { totalRent, totalUtilities, grandTotal, utilityPerPerson, shares };
  }, [splitMode, rent, electricity, wifi, maid, other, roommates]);

  const handleCopy = async () => {
    const lines = [
      `*Flat Monthly Bill Split (${splitMode === 'equal' ? 'Equal' : 'By Room Size'})*`,
      `Rent: ${formatINR(result.totalRent)} | Utilities: ${formatINR(result.totalUtilities)}`,
      `Total: *${formatINR(result.grandTotal)}*`,
      '',
      ...result.shares.map(
        (s) =>
          `• ${s.name}: *${formatINR(s.totalShare)}* (Rent ${formatINR(s.rentShare)} + Utilities ${formatINR(s.utilityShare)})`
      ),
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
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-lg font-extrabold text-slate-900">Monthly Flat Bills</h2>
          <div className="grid grid-cols-2 rounded-xl bg-slate-100 p-1 text-xs font-bold">
            <button
              type="button"
              onClick={() => setSplitMode('equal')}
              className={`rounded-lg px-3 py-1.5 transition ${
                splitMode === 'equal' ? 'bg-white text-emerald-700 shadow-sm' : 'text-slate-500'
              }`}
            >
              Equal Split
            </button>
            <button
              type="button"
              onClick={() => setSplitMode('room-size')}
              className={`rounded-lg px-3 py-1.5 transition ${
                splitMode === 'room-size' ? 'bg-white text-emerald-700 shadow-sm' : 'text-slate-500'
              }`}
            >
              By Room Size
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="rr-rent" className="mb-1.5 block text-sm font-semibold text-slate-700">
              House Rent (₹)
            </label>
            <input
              id="rr-rent"
              type="number"
              min="0"
              value={rent}
              onChange={(e) => setRent(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm font-semibold text-slate-900 outline-none focus:border-emerald-500 focus:bg-white focus:ring-4 focus:ring-emerald-500/10"
            />
          </div>
          <div>
            <label htmlFor="rr-elec" className="mb-1.5 block text-sm font-semibold text-slate-700">
              Electricity Bill (₹)
            </label>
            <input
              id="rr-elec"
              type="number"
              min="0"
              value={electricity}
              onChange={(e) => setElectricity(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm font-semibold text-slate-900 outline-none focus:border-emerald-500 focus:bg-white focus:ring-4 focus:ring-emerald-500/10"
            />
          </div>
          <div>
            <label htmlFor="rr-wifi" className="mb-1.5 block text-sm font-semibold text-slate-700">
              Broadband WiFi (₹)
            </label>
            <input
              id="rr-wifi"
              type="number"
              min="0"
              value={wifi}
              onChange={(e) => setWifi(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm font-semibold text-slate-900 outline-none focus:border-emerald-500 focus:bg-white focus:ring-4 focus:ring-emerald-500/10"
            />
          </div>
          <div>
            <label htmlFor="rr-maid" className="mb-1.5 block text-sm font-semibold text-slate-700">
              Maid / Cook (₹)
            </label>
            <input
              id="rr-maid"
              type="number"
              min="0"
              value={maid}
              onChange={(e) => setMaid(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm font-semibold text-slate-900 outline-none focus:border-emerald-500 focus:bg-white focus:ring-4 focus:ring-emerald-500/10"
            />
          </div>
          <div className="sm:col-span-2">
            <label htmlFor="rr-other" className="mb-1.5 block text-sm font-semibold text-slate-700">
              Water, Gas &amp; Misc Maintenance (₹)
            </label>
            <input
              id="rr-other"
              type="number"
              min="0"
              value={other}
              onChange={(e) => setOther(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm font-semibold text-slate-900 outline-none focus:border-emerald-500 focus:bg-white focus:ring-4 focus:ring-emerald-500/10"
            />
          </div>
        </div>

        <div className="border-t border-slate-100 pt-4">
          <div className="mb-3 flex items-center justify-between">
            <span className="text-sm font-bold text-slate-800">
              Roommates / Rooms ({roommates.length})
            </span>
            <button
              type="button"
              onClick={addRoommate}
              className="inline-flex items-center gap-1 rounded-xl bg-emerald-50 px-3 py-1.5 text-xs font-bold text-emerald-700 transition hover:bg-emerald-100"
            >
              <Plus className="h-3.5 w-3.5" />
              Add Room
            </button>
          </div>

          <div className="space-y-2.5">
            {roommates.map((r) => (
              <div key={r.id} className="flex items-center gap-2">
                <input
                  type="text"
                  value={r.name}
                  onChange={(e) => updateRoommate(r.id, 'name', e.target.value)}
                  placeholder="Room or roommate name"
                  className="flex-1 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm font-medium text-slate-900 outline-none focus:border-emerald-500 focus:bg-white"
                />
                {splitMode === 'room-size' && (
                  <div className="relative w-28 shrink-0">
                    <input
                      type="number"
                      min="1"
                      value={r.sqft}
                      onChange={(e) => updateRoommate(r.id, 'sqft', e.target.value)}
                      className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2 pl-3 pr-9 text-sm font-semibold text-slate-900 outline-none focus:border-emerald-500 focus:bg-white"
                    />
                    <span className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 text-[10px] font-bold text-slate-400">
                      sq.ft
                    </span>
                  </div>
                )}
                <button
                  type="button"
                  disabled={roommates.length <= 2}
                  onClick={() => removeRoommate(r.id)}
                  aria-label="Remove room"
                  className="rounded-xl p-2 text-slate-400 transition hover:bg-rose-50 hover:text-rose-600 disabled:opacity-30"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>
          {splitMode === 'room-size' && (
            <p className="mt-2 text-[11px] text-slate-500">
              Rent scales by room sq.ft.; electricity, WiFi, maid, and misc utilities stay split
              equally.
            </p>
          )}
        </div>
      </div>

      {/* Results */}
      <div className="space-y-4 lg:col-span-2">
        <div className="rounded-3xl bg-gradient-to-br from-emerald-600 to-teal-700 p-6 text-white shadow-lg shadow-emerald-900/15">
          <p className="text-xs font-bold uppercase tracking-wider text-emerald-100">
            Total Monthly Household Cost
          </p>
          <p className="mt-1 text-4xl font-extrabold tracking-tight">
            {formatINR(result.grandTotal)}
          </p>
          <div className="mt-4 grid grid-cols-2 gap-3 rounded-2xl bg-white/15 p-3.5 text-xs backdrop-blur">
            <div>
              <p className="uppercase tracking-wide text-emerald-100">Rent</p>
              <p className="mt-0.5 text-sm font-extrabold">{formatINR(result.totalRent)}</p>
            </div>
            <div>
              <p className="uppercase tracking-wide text-emerald-100">Utilities</p>
              <p className="mt-0.5 text-sm font-extrabold">{formatINR(result.totalUtilities)}</p>
            </div>
          </div>
        </div>

        <div className="rounded-3xl border border-slate-200/80 bg-white p-5 shadow-sm">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
            Per Roommate Share
          </h3>

          <div className="mt-3 divide-y divide-slate-100">
            {result.shares.map((s) => (
              <div key={s.id} className="flex items-center justify-between gap-2 py-3">
                <div className="min-w-0">
                  <p className="truncate text-sm font-bold text-slate-900">{s.name}</p>
                  <p className="text-[11px] text-slate-500">
                    Rent {formatINR(s.rentShare)} ({s.rentPct.toFixed(1)}%) + Utilities{' '}
                    {formatINR(s.utilityShare)}
                  </p>
                </div>
                <p className="shrink-0 text-base font-extrabold text-emerald-700">
                  {formatINR(s.totalShare)}
                </p>
              </div>
            ))}
          </div>

          <div className="mt-4 space-y-2">
            <button
              type="button"
              onClick={handleCopy}
              className="flex w-full items-center justify-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 py-2.5 text-sm font-bold text-emerald-800 transition hover:bg-emerald-100"
            >
              {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
              {copied ? 'Copied Split!' : 'Copy WhatsApp Breakdown'}
            </button>
            <Link
              href="/templates"
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-slate-900 py-2.5 text-sm font-bold text-white transition hover:bg-slate-800"
            >
              Use Flat Monthly Template
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
