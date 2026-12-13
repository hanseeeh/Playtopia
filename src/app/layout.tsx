import type { Metadata, Viewport } from 'next';
import type { ReactNode } from 'react';
import { ShellProvider } from '@/components/Shell';
import { Topbar } from '@/components/Topbar';
import './globals.css';

export const metadata: Metadata = {
  title: 'Playtopia — Koleksi Game Klasik',
  description:
    'Kumpulan game klasik sederhana yang bisa langsung dimainkan di browser. Tanpa install, tanpa daftar akun.',
  icons: { icon: '/favicon.svg' },
};

export const viewport: Viewport = {
  themeColor: '#f5f6f8',
};

const themeScript = `try {
  if (JSON.parse(localStorage.getItem('playtopia.prefs.theme')) === 'dark') document.documentElement.dataset.theme = 'dark';
} catch {}`;

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="id" data-theme="light" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body className="flex min-h-dvh flex-col">
        <ShellProvider>
          <Topbar />
          <main className="mx-auto w-full max-w-[1120px] flex-1 px-4 py-6 sm:px-6">{children}</main>
          <footer className="flex flex-wrap justify-center gap-2 px-4 py-8 text-xs text-faint">
            <span>Playtopia — dibuat oleh Hans Thobie Sachio</span>
            <span aria-hidden className="opacity-50">
              ·
            </span>
            <span>Berjalan sepenuhnya di browser kamu</span>
          </footer>
        </ShellProvider>
      </body>
    </html>
  );
}
