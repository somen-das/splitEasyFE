'use client';

import { useEffect } from 'react';
import { useToast } from '@/components/Toast';

export const SW_URL =
  process.env.NODE_ENV === 'production' ? '/sw.js' : '/sw.js?mode=dev';

export function PwaRegister() {
  const { showToast } = useToast();

  useEffect(() => {
    if (typeof window === 'undefined' || !('serviceWorker' in navigator)) return;

    let active = true;

    navigator.serviceWorker
      .register(SW_URL, { scope: '/' })
      .then((reg) => {
        if (!active) return;
        reg.addEventListener('updatefound', () => {
          const installing = reg.installing;
          if (!installing) return;
          installing.addEventListener('statechange', () => {
            if (
              active &&
              installing.state === 'installed' &&
              navigator.serviceWorker.controller &&
              process.env.NODE_ENV === 'production'
            ) {
              showToast('App updated! Refresh for the latest version.', 'info');
            }
          });
        });
      })
      .catch((err) => {
        console.error('Service worker registration failed:', err);
      });

    return () => {
      active = false;
    };
  }, [showToast]);

  return null;
}
