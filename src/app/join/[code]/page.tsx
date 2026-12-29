'use client';

import React, { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import { AlertCircle, CheckCircle2, Loader2 } from 'lucide-react';
import { AppShell } from '@/components/AppShell';
import { BrandLogo } from '@/components/BrandLogo';
import { useAuth } from '@/components/AuthContext';
import { useToast } from '@/components/Toast';
import { api, getErrorMessage } from '@/lib/api';
import type { Group } from '@/types';

export default function JoinByCodePage() {
  const params = useParams<{ code: string }>();
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();
  const { showToast } = useToast();

  const code = typeof params?.code === 'string' ? params.code.trim().toUpperCase() : '';
  const attemptedRef = useRef(false);

  const [status, setStatus] = useState<'joining' | 'joined' | 'error'>('joining');
  const [groupTitle, setGroupTitle] = useState('');
  const [errorMessage, setErrorMessage] = useState('');

  useEffect(() => {
    if (authLoading) return;
    if (!user) {
      const next = encodeURIComponent(`/join/${code}`);
      router.replace(`/login?next=${next}`);
      return;
    }

    if (!code) {
      setStatus('error');
      setErrorMessage('Invalid or missing invite code.');
      return;
    }

    if (attemptedRef.current) return;
    attemptedRef.current = true;

    async function joinGroup() {
      try {
        const { data } = await api.post<{ group: Group; alreadyMember: boolean }>(
          `/groups/join/${encodeURIComponent(code)}`
        );
        setGroupTitle(data.group.title);
        setStatus('joined');
        showToast(
          data.alreadyMember
            ? `Already a member of "${data.group.title}"`
            : `Joined "${data.group.title}"!`
        );
        router.replace(`/group/${data.group._id}`);
      } catch (err) {
        setStatus('error');
        setErrorMessage(getErrorMessage(err, 'Could not join group with this invite code.'));
      }
    }

    joinGroup();
  }, [authLoading, user, code, router, showToast]);

  const handleRetry = () => {
    attemptedRef.current = false;
    setStatus('joining');
    setErrorMessage('');
    if (user && code) {
      attemptedRef.current = true;
      api
        .post<{ group: Group; alreadyMember: boolean }>(
          `/groups/join/${encodeURIComponent(code)}`
        )
        .then(({ data }) => {
          setGroupTitle(data.group.title);
          setStatus('joined');
          router.replace(`/group/${data.group._id}`);
        })
        .catch((err) => {
          setStatus('error');
          setErrorMessage(getErrorMessage(err, 'Could not join group.'));
        });
    }
  };

  return (
    <AppShell>
      <main className="flex flex-1 flex-col items-center justify-center px-6 py-12 text-center">
        <BrandLogo size={52} />

        <div className="mt-6 w-full max-w-sm rounded-3xl border border-slate-200/80 bg-white p-6 shadow-sm">
          {status === 'joining' && (
            <>
              <Loader2 className="mx-auto h-9 w-9 animate-spin text-emerald-600" />
              <h1 className="mt-4 text-lg font-bold text-slate-900">Joining group...</h1>
              <p className="mt-1 text-sm text-slate-500">
                Verifying invite code{' '}
                <span className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-xs font-bold text-slate-800">
                  {code}
                </span>
              </p>
            </>
          )}

          {status === 'joined' && (
            <>
              <CheckCircle2 className="mx-auto h-10 w-10 text-emerald-600" />
              <h1 className="mt-4 text-lg font-bold text-slate-900">You&apos;re in!</h1>
              <p className="mt-1 text-sm text-slate-500">
                Redirecting to <span className="font-semibold text-slate-800">{groupTitle}</span>...
              </p>
            </>
          )}

          {status === 'error' && (
            <>
              <AlertCircle className="mx-auto h-10 w-10 text-rose-500" />
              <h1 className="mt-4 text-lg font-bold text-slate-900">Couldn&apos;t join group</h1>
              <p className="mt-1 text-sm text-slate-500">{errorMessage}</p>
              <div className="mt-5 flex gap-2.5">
                <button
                  type="button"
                  onClick={handleRetry}
                  className="flex-1 rounded-xl bg-emerald-600 py-2.5 text-sm font-semibold text-white transition hover:bg-emerald-700"
                >
                  Retry
                </button>
                <Link
                  href="/dashboard"
                  className="flex-1 rounded-xl border border-slate-200 bg-white py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
                >
                  Dashboard
                </Link>
              </div>
            </>
          )}
        </div>
      </main>
    </AppShell>
  );
}
