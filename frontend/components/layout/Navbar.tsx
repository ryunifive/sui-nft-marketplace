'use client';

import { ConnectButton, useCurrentAccount } from '@mysten/dapp-kit';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState } from 'react';
import { Menu, X, Zap } from 'lucide-react';

const NAV_LINKS = [
  { href: '/marketplace', label: 'Explore' },
  { href: '/create',      label: 'Create'  },
  { href: '/my-nfts',     label: 'My NFTs' },
];

export function Navbar() {
  const account  = useCurrentAccount();
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  return (
    <nav className="sticky top-0 z-50 glass border-b border-ink-800">
      <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
        {/* Logo */}
        <Link href="/" className="flex items-center gap-2 group">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-neon-blue to-neon-violet flex items-center justify-center">
            <Zap size={16} className="text-white" />
          </div>
          <span className="font-display italic text-xl text-ink-50 group-hover:gradient-text transition-all">
            SuiMarket
          </span>
        </Link>

        {/* Desktop nav */}
        <div className="hidden md:flex items-center gap-8">
          {NAV_LINKS.map(({ href, label }) => (
            <Link
              key={href}
              href={href}
              className={`text-sm font-medium transition-colors ${
                pathname.startsWith(href)
                  ? 'text-neon-blue'
                  : 'text-ink-300 hover:text-ink-50'
              }`}
            >
              {label}
            </Link>
          ))}
        </div>

        {/* Right side */}
        <div className="hidden md:flex items-center gap-4">
          {account && (
            <span className="font-mono text-xs text-ink-400 bg-ink-800 px-3 py-1.5 rounded-full">
              {account.address.slice(0, 6)}…{account.address.slice(-4)}
            </span>
          )}
          <ConnectButton
            connectText="Connect Wallet"
            style={{
              background: 'linear-gradient(135deg, #4F6EF7, #8B5CF6)',
              border: 'none',
              borderRadius: '10px',
              color: '#fff',
              fontSize: '13px',
              fontWeight: 600,
              padding: '8px 18px',
              cursor: 'pointer',
              fontFamily: 'DM Sans, sans-serif',
            }}
          />
        </div>

        {/* Mobile menu button */}
        <button
          className="md:hidden text-ink-300 hover:text-ink-50"
          onClick={() => setOpen(!open)}
        >
          {open ? <X size={22} /> : <Menu size={22} />}
        </button>
      </div>

      {/* Mobile menu */}
      {open && (
        <div className="md:hidden glass border-t border-ink-800 px-6 py-4 flex flex-col gap-4">
          {NAV_LINKS.map(({ href, label }) => (
            <Link
              key={href}
              href={href}
              onClick={() => setOpen(false)}
              className={`text-sm font-medium ${
                pathname.startsWith(href) ? 'text-neon-blue' : 'text-ink-300'
              }`}
            >
              {label}
            </Link>
          ))}
          <ConnectButton connectText="Connect Wallet" />
        </div>
      )}
    </nav>
  );
}
