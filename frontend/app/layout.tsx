import type { Metadata } from 'next';
import { Providers } from './providers';
import { Navbar } from '@/components/layout/Navbar';
import { Toaster } from 'react-hot-toast';
import './globals.css';

export const metadata: Metadata = {
  title: 'SuiMarket — NFT Marketplace',
  description: 'Discover, create, and trade NFTs on the Sui blockchain.',
  openGraph: {
    title: 'SuiMarket',
    description: 'The decentralized NFT marketplace powered by Sui.',
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Instrument+Serif:ital@0;1&family=DM+Sans:opsz,wght@9..40,300;9..40,400;9..40,500;9..40,600&family=JetBrains+Mono:wght@400;500&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="bg-ink-900 text-ink-50 font-body antialiased">
        <Providers>
          <div className="min-h-screen flex flex-col">
            <Navbar />
            <main className="flex-1">{children}</main>
            <footer className="border-t border-ink-800 py-10 mt-20">
              <div className="max-w-7xl mx-auto px-6 flex flex-col md:flex-row items-center justify-between gap-4 text-ink-400 text-sm">
                <span className="font-display italic text-lg text-ink-200">SuiMarket</span>
                <p>© {new Date().getFullYear()} SuiMarket. Powered by the Sui blockchain.</p>
                <div className="flex gap-6">
                  <a href="/marketplace" className="hover:text-ink-50 transition-colors">Explore</a>
                  <a href="/create"      className="hover:text-ink-50 transition-colors">Create</a>
                  <a href="/my-nfts"     className="hover:text-ink-50 transition-colors">My NFTs</a>
                </div>
              </div>
            </footer>
          </div>
          <Toaster
            position="bottom-right"
            toastOptions={{
              style: {
                background: '#16163a',
                color: '#f5f5f7',
                border: '1px solid #2a2a52',
                borderRadius: '12px',
                fontFamily: 'DM Sans, sans-serif',
              },
            }}
          />
        </Providers>
      </body>
    </html>
  );
}
