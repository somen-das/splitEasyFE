import type { Metadata, Viewport } from 'next';
import './globals.css';
import { AuthProvider } from '@/components/AuthContext';
import { ToastProvider } from '@/components/Toast';
import { RealtimeProvider } from '@/components/RealtimeProvider';
import { PwaRegister } from '@/components/PwaRegister';
import { InstallPwaBanner } from '@/components/InstallPwaBanner';

export const metadata: Metadata = {
  title: 'SplitEasy — Group Expense Splitter',
  description:
    'Split group expenses effortlessly, simplify debts automatically, and settle instantly via UPI.',
  applicationName: 'SplitEasy',
  manifest: '/manifest.json',
  appleWebApp: {
    capable: true,
    statusBarStyle: 'default',
    title: 'SplitEasy',
  },
  formatDetection: {
    telephone: false,
  },
  icons: {
    icon: [
      { url: '/icons/icon.svg', type: 'image/svg+xml' },
      { url: '/icons/icon-192.png', sizes: '192x192', type: 'image/png' },
      { url: '/icons/icon-512.png', sizes: '512x512', type: 'image/png' },
    ],
    apple: [{ url: '/icons/apple-touch-icon.png', sizes: '180x180', type: 'image/png' }],
  },
};

export const viewport: Viewport = {
  themeColor: '#059669',
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
  viewportFit: 'cover',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="app-backdrop font-sans antialiased text-slate-900 min-h-dvh">
        <AuthProvider>
          <ToastProvider>
            <RealtimeProvider>
              <PwaRegister />
              {children}
              <InstallPwaBanner />
            </RealtimeProvider>
          </ToastProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
