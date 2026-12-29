import React from 'react';

export function AppShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="mx-auto flex min-h-dvh w-full max-w-lg flex-col bg-slate-50 shadow-none sm:border-x sm:border-emerald-100/80 sm:shadow-xl sm:shadow-emerald-950/5">
      {children}
    </div>
  );
}
