'use client';

import React, { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Flame, Loader2, RefreshCw, Users } from 'lucide-react';
import { AppShell } from '@/components/AppShell';
import { Avatar } from '@/components/Avatar';
import { BrandLogo } from '@/components/BrandLogo';
import { NotificationBell } from '@/components/NotificationBell';
import { ProfileModal } from '@/components/ProfileModal';
import { DailyPocketMeterCard } from '@/components/daily/DailyPocketMeterCard';
import { DailyStreakCard } from '@/components/daily/DailyStreakCard';
import { GoalJarsCard } from '@/components/daily/GoalJarsCard';
import { KarmaScoreCard } from '@/components/daily/KarmaScoreCard';
import { DailyWrapPollCard } from '@/components/daily/DailyWrapPollCard';
import { useAuth } from '@/components/AuthContext';
import { useToast } from '@/components/Toast';
import { api, getErrorMessage } from '@/lib/api';
import type { DailyHubResponse } from '@/types';

export default function DailyHubPage() {
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();
  const { showToast } = useToast();

  const [hub, setHub] = useState<DailyHubResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');
  const [showProfile, setShowProfile] = useState(false);

  const loadHub = useCallback(async (isRefresh = false) => {
    if (isRefresh) setRefreshing(true);
    else setLoading(true);
    setError('');
    try {
      const { data } = await api.get<DailyHubResponse>('/daily');
      setHub(data);
    } catch (err) {
      setError(getErrorMessage(err, 'Could not load Daily Hub'));
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    if (authLoading) return;
    if (!user) {
      router.replace('/login?next=%2Fdaily');
      return;
    }
    loadHub(false);
  }, [authLoading, user, router, loadHub]);

  if (authLoading || (!user && loading)) {
    return (
      <AppShell>
        <div className="flex flex-1 items-center justify-center">
          <Loader2 className="h-7 w-7 animate-spin text-emerald-600" />
        </div>
      </AppShell>
    );
  }

  if (!user) return null;

  return (
    <AppShell>
      {/* Sticky Top Header + Hub Switcher */}
      <header className="sticky top-0 z-30 border-b border-emerald-100 bg-white/95 backdrop-blur-md safe-pt">
        <div className="flex items-center justify-between gap-3 px-4 py-3">
          <Link
            href="/"
            className="flex items-center gap-2.5 rounded-xl transition hover:opacity-80"
            aria-label="Go to SplitEasy home page"
          >
            <BrandLogo size={34} />
            <div>
              <h1 className="text-base font-extrabold leading-tight tracking-tight text-slate-900">
                Daily Hub
              </h1>
              <p className="text-[11px] font-medium text-slate-500">
                {hub?.istDate ? `Today · ${hub.istDate}` : `Hi, ${user.name.split(' ')[0]}`}
              </p>
            </div>
          </Link>

          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={refreshing}
              onClick={() => loadHub(true)}
              className="flex h-9 w-9 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-600 transition hover:border-emerald-300 hover:bg-emerald-50/50"
              aria-label="Refresh Daily Hub"
            >
              <RefreshCw className={`h-4 w-4 ${refreshing ? 'animate-spin' : ''}`} />
            </button>
            <NotificationBell />
            <button
              type="button"
              onClick={() => setShowProfile(true)}
              className="flex items-center gap-2 rounded-full border border-slate-200 bg-white py-1 pl-1 pr-3 text-left transition hover:border-emerald-300 hover:bg-emerald-50/40"
              aria-label="Open profile settings"
            >
              <Avatar name={user.name} seed={user._id} size="sm" />
              <span className="hidden text-xs font-semibold text-slate-700 sm:inline">Profile</span>
            </button>
          </div>
        </div>

        {/* Switcher between Trips & Daily Hub */}
        <div className="px-4 pb-3">
          <div className="grid grid-cols-2 rounded-2xl bg-slate-100 p-1">
            <Link
              href="/dashboard"
              className="flex items-center justify-center gap-1.5 rounded-xl py-2 text-xs font-bold text-slate-500 transition hover:text-slate-800"
            >
              <Users className="h-3.5 w-3.5" />
              Groups &amp; Trips
            </Link>
            <span className="flex items-center justify-center gap-1.5 rounded-xl bg-white py-2 text-xs font-bold text-emerald-700 shadow-sm">
              <Flame className="h-3.5 w-3.5 text-amber-500" />
              Daily Hub
              {hub && hub.streak.currentStreak > 0 && (
                <span className="rounded-full bg-amber-100 px-1.5 py-0.5 text-[10px] font-extrabold text-amber-800">
                  {hub.streak.currentStreak}d
                </span>
              )}
            </span>
          </div>
        </div>
      </header>

      <main className="flex-1 space-y-4 px-4 pb-16 pt-4">
        {loading ? (
          <div className="space-y-3">
            {[1, 2, 3, 4].map((i) => (
              <div
                key={i}
                className="h-36 animate-pulse rounded-3xl border border-slate-100 bg-white"
              />
            ))}
          </div>
        ) : error || !hub ? (
          <div className="rounded-2xl border border-rose-200 bg-rose-50 p-5 text-center text-sm text-rose-700">
            <p>{error || 'Failed to load Daily Hub.'}</p>
            <button
              type="button"
              onClick={() => loadHub(false)}
              className="mt-3 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-bold text-white"
            >
              Try Again
            </button>
          </div>
        ) : (
          <>
            {/* 1. Safe-to-Spend Personal Pocket Meter */}
            <DailyPocketMeterCard
              pocket={hub.pocket}
              onPocketUpdated={(pocket, streak) =>
                setHub((prev) =>
                  prev
                    ? {
                        ...prev,
                        pocket,
                        streak: streak || prev.streak,
                      }
                    : prev
                )
              }
            />

            {/* 2. Daily Money Streak + Squad Leaderboard */}
            <DailyStreakCard
              streak={hub.streak}
              leaderboard={hub.squadLeaderboard}
              onUpdated={(streak, squadLeaderboard) =>
                setHub((prev) => (prev ? { ...prev, streak, squadLeaderboard } : prev))
              }
            />

            {/* 4. Micro Goal Jars + Daily Mystery Save */}
            <GoalJarsCard
              jars={hub.goalJars}
              mystery={hub.dailyMystery}
              onUpdated={(goalJars, dailyMystery) =>
                setHub((prev) => (prev ? { ...prev, goalJars, dailyMystery } : prev))
              }
            />

            {/* 5. Settler Karma Score & Smart Nudge */}
            <KarmaScoreCard karma={hub.karma} />

            {/* 6. Today's Spend Pulse + 1-Min Tip + Daily Money Poll */}
            <DailyWrapPollCard
              pocket={hub.pocket}
              poll={hub.poll}
              onPollUpdated={(poll) => setHub((prev) => (prev ? { ...prev, poll } : prev))}
            />
          </>
        )}
      </main>

      <ProfileModal
        open={showProfile}
        onClose={() => setShowProfile(false)}
        onSaved={() => showToast('Profile updated')}
        onLogout={() => {
          showToast('Signed out', 'info');
          router.replace('/login');
        }}
      />
    </AppShell>
  );
}
