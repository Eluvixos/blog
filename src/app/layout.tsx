import type { Metadata } from 'next';
import './globals.css';
import { Navbar } from '@/components/Navbar';
import { Footer } from '@/components/Footer';

export const metadata: Metadata = {
  title: {
    default: 'Eluvix Journal — Engineering Dispatches from the Sovereign Stack',
    template: '%s | Eluvix Journal',
  },
  description:
    'Official engineering blog for Eluvix Brain v2.0, Eluvix Router, EluvixOS, and Eluvix Permafrost — release deep dives, eBPF/kernel postmortems, OpenZFS WORM backups, and local-first AI architecture.',
  metadataBase: new URL('https://blog.eluvix.com'),
  alternates: {
    types: {
      'application/rss+xml': 'https://blog.eluvix.com/rss.xml',
      'application/atom+xml': 'https://blog.eluvix.com/atom.xml',
    },
  },
  openGraph: {
    title: 'Eluvix Journal — Engineering Dispatches from the Sovereign Stack',
    description:
      'Release deep dives, kernel & eBPF postmortems, OpenZFS WORM backups, and local-first AI architecture.',
    url: 'https://blog.eluvix.com',
    siteName: 'Eluvix Journal',
    images: [
      {
        url: '/og-image.png?v=1',
        width: 1200,
        height: 630,
        type: 'image/png',
        alt: 'Eluvix Journal — blog.eluvix.com',
      },
    ],
    locale: 'en_US',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Eluvix Journal — Engineering Dispatches from the Sovereign Stack',
    description:
      'Updates, architecture notes, and security engineering from Eluvix, EluvixOS, Router, and Permafrost.',
    images: [{ url: '/og-image.png?v=1', width: 1200, height: 630, alt: 'Eluvix Journal' }],
  },
  icons: {
    icon: [
      { url: '/favicon.svg', type: 'image/svg+xml' },
      { url: '/favicon.png', type: 'image/png', sizes: '64x64' },
    ],
    shortcut: '/favicon.png',
    apple: '/apple-touch-icon.png',
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className="dark" suppressHydrationWarning>
      <head>
        <script async src="https://www.googletagmanager.com/gtm.js?id=GTM-MBSB3FNJ" />
        <script
          dangerouslySetInnerHTML={{
            __html: `window.dataLayer = window.dataLayer || []; function gtag(){dataLayer.push(arguments);} gtag('js', new Date());`,
          }}
        />
        <meta name="referrer" content="strict-origin-when-cross-origin" />
        <script
          dangerouslySetInnerHTML={{
            __html: `
              try {
                var st = localStorage.getItem('eluvix_site_theme');
                var mode = st === 'light' ? 'light' : 'dark';
                var rootEl = document.documentElement;
                rootEl.setAttribute('data-site-theme', mode);
                if (mode === 'light') { rootEl.classList.add('light'); rootEl.classList.remove('dark'); }
                else { rootEl.classList.add('dark'); rootEl.classList.remove('light'); }
              } catch (e) {}
            `,
          }}
        />
      </head>
      <body className="antialiased bg-[var(--theme-bg)] text-[var(--theme-text)] flex flex-col min-h-screen">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:left-2 focus:top-2 focus:z-[100] focus:bg-[var(--theme-gold-fill)] focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-[var(--theme-gold-on-fill)]"
        >
          Skip to content
        </a>
        <Navbar />
        <main id="main-content" className="flex-1">
          {children}
        </main>
        <Footer />
      </body>
    </html>
  );
}
