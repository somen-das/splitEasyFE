'use client';

import React, { useEffect, useState } from 'react';
import { BellOff, BellRing, Loader2 } from 'lucide-react';
import { api, getErrorMessage } from '@/lib/api';
import { SW_URL } from '@/components/PwaRegister';
import { useToast } from '@/components/Toast';

function urlBase64ToUint8Array(base64String: string): Uint8Array<ArrayBuffer> {
  const padding = '='.repeat((4 - (base64String.length % 4)) % 4);
  const base64 = (base64String + padding).replace(/-/g, '+').replace(/_/g, '/');
  const rawData = window.atob(base64);
  const buffer = new ArrayBuffer(rawData.length);
  const outputArray = new Uint8Array(buffer);
  for (let i = 0; i < rawData.length; i += 1) {
    outputArray[i] = rawData.charCodeAt(i);
  }
  return outputArray;
}

export function PushToggleButton() {
  const { showToast } = useToast();
  const [supported, setSupported] = useState(true);
  const [subscribed, setSubscribed] = useState(false);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (
      typeof window === 'undefined' ||
      !('serviceWorker' in navigator) ||
      !('PushManager' in window) ||
      !('Notification' in window)
    ) {
      setSupported(false);
      return;
    }

    navigator.serviceWorker
      .getRegistration('/')
      .then((reg) => reg?.pushManager.getSubscription())
      .then((sub) => setSubscribed(Boolean(sub)))
      .catch(() => {});
  }, []);

  const handleToggle = async () => {
    if (!supported) {
      showToast('Push notifications are not supported in this browser.', 'error');
      return;
    }

    setBusy(true);
    try {
      if (subscribed) {
        const reg = await navigator.serviceWorker.getRegistration('/');
        const existingSub = await reg?.pushManager.getSubscription();
        if (existingSub) {
          await api.post('/push/unsubscribe', { endpoint: existingSub.endpoint }).catch(() => {});
          await existingSub.unsubscribe();
        }
        setSubscribed(false);
        showToast('Device push alerts turned off.', 'info');
        return;
      }

      if (Notification.permission === 'denied') {
        showToast('Notifications are blocked in browser settings. Enable them to subscribe.', 'error');
        return;
      }

      const { data: keyData } = await api.get<{ enabled: boolean; publicKey: string }>(
        '/push/public-key'
      );
      if (!keyData.enabled || !keyData.publicKey) {
        showToast('Web Push is not configured on the server yet (missing VAPID keys).', 'error');
        return;
      }

      const permission =
        Notification.permission === 'granted'
          ? 'granted'
          : await Notification.requestPermission();
      if (permission !== 'granted') {
        showToast('Notification permission was not granted.', 'info');
        return;
      }

      // Ensure Service Worker is registered using the matching dev/prod URL
      const registration = await navigator.serviceWorker.register(SW_URL, { scope: '/' });
      await navigator.serviceWorker.ready;

      let subscription = await registration.pushManager.getSubscription();
      if (!subscription) {
        subscription = await registration.pushManager.subscribe({
          userVisibleOnly: true,
          applicationServerKey: urlBase64ToUint8Array(keyData.publicKey),
        });
      }

      await api.post('/push/subscribe', subscription.toJSON());
      setSubscribed(true);
      showToast('Device push alerts enabled!');
    } catch (err) {
      showToast(getErrorMessage(err, 'Could not update push alert settings'), 'error');
    } finally {
      setBusy(false);
    }
  };

  if (!supported) {
    return (
      <div className="rounded-xl bg-slate-50 px-3 py-2 text-[11px] text-slate-500">
        Push alerts unavailable in this browser (on iOS, install SplitEasy to Home Screen first).
      </div>
    );
  }

  return (
    <button
      type="button"
      disabled={busy}
      onClick={handleToggle}
      className={`flex w-full items-center justify-between gap-2 rounded-xl border px-3 py-2 text-xs font-bold transition disabled:opacity-60 ${
        subscribed
          ? 'border-emerald-200 bg-emerald-50 text-emerald-800 hover:bg-emerald-100'
          : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
      }`}
    >
      <span className="inline-flex items-center gap-2">
        {busy ? (
          <Loader2 className="h-3.5 w-3.5 animate-spin" />
        ) : subscribed ? (
          <BellRing className="h-3.5 w-3.5 text-emerald-600" />
        ) : (
          <BellOff className="h-3.5 w-3.5 text-slate-400" />
        )}
        {subscribed ? 'Push Alerts On' : 'Enable Push Alerts'}
      </span>
      <span
        className={`rounded-full px-2 py-0.5 text-[10px] font-bold uppercase ${
          subscribed ? 'bg-emerald-600 text-white' : 'bg-slate-100 text-slate-500'
        }`}
      >
        {subscribed ? 'Disable' : 'Enable'}
      </span>
    </button>
  );
}
