'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { ArrowLeft, Loader2, Lock } from 'lucide-react';
import { useAuth } from '@/components/AuthContext';
import { SavingsChallengeCalculator } from '@/components/calculators/SavingsChallengeCalculator';
import { api } from '@/lib/api';

type AccessState = 'checking' | 'allowed' | 'denied';

export function SavingsAccessGuard() {
  const { user, loading: authLoading } = useAuth();
  const [access, setAccess] = useState<AccessState>('checking');

  useEffect(() => {
    if (authLoading) return;
    if (!user) {
      setAccess('denied');
      return;
    }

    let active = true;
    setAccess('checking');
    api
      .get('/savings')
      .then(() => {
        if (active) setAccess('allowed');
      })
      .catch(() => {
        if (active) setAccess('denied');
      });

    return () => {
      active = false;
    };
  }, [authLoading, user]);

  if (authLoading || access === 'checking') {
    return (
      <div className="flex flex-col items-center justify-center rounded-3xl border border-slate-200/80 bg-white px-6 py-16 text-center shadow-sm">
        <Loader2 className="h-7 w-7 animate-spin text-emerald-600" />
        <p className="mt-3 text-xs font-medium text-slate-500">Checking access...</p>
      </div>
    );
  }

  if (access !== 'allowed') {
    return (
      <div className="flex flex-col items-center justify-center rounded-3xl border border-slate-200/80 bg-white px-6 py-14 text-center shadow-sm">
        <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-100 text-slate-600">
          <Lock className="h-6 w-6" />
        </div>
        <h2 className="mt-4 text-xl font-extrabold text-slate-900">Page not available</h2>
        <p className="mt-1.5 max-w-sm text-sm text-slate-500">
          This route is private and only accessible to an authorized SplitEasy account.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Link
            href={user ? '/dashboard' : '/login?next=/calculators/365-day-savings-challenge'}
            className="rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-bold text-white transition hover:bg-emerald-700"
          >
            {user ? 'Go to Dashboard' : 'Sign In'}
          </Link>
          <Link
            href="/calculators"
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-5 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
          >
            <ArrowLeft className="h-4 w-4" />
            All Calculators
          </Link>
        </div>
      </div>
    );
  }

  return <SavingsChallengeCalculator />;
}
