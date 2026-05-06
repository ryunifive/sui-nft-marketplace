'use client';

import { useKioskListings } from '@/hooks/useKioskListings';
import { MarketplaceNFTCard, NFTCardSkeleton } from '@/components/nft/NFTCard';
import { Search, SlidersHorizontal } from 'lucide-react';
import { useState } from 'react';

export default function MarketplacePage() {
  const { data: listings, isLoading, error } = useKioskListings();
  const [search, setSearch] = useState('');

  const filtered = listings?.filter((l) =>
    l.metadata.name.toLowerCase().includes(search.toLowerCase()),
  ) ?? [];

  return (
    <div className="max-w-7xl mx-auto px-6 py-12">
      {/* Header */}
      <div className="mb-10">
        <h1 className="font-display italic text-5xl text-ink-50 mb-3">
          Explore <span className="gradient-text">NFTs</span>
        </h1>
        <p className="text-ink-400">
          Browse {listings?.length ?? '…'} items listed across the Sui blockchain.
        </p>
      </div>

      {/* Search & Filters */}
      <div className="flex gap-4 mb-10">
        <div className="relative flex-1">
          <Search size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-ink-400" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by name…"
            className="w-full bg-ink-800 border border-ink-700 rounded-xl pl-11 pr-4 py-3 text-ink-50 placeholder:text-ink-500 focus:outline-none focus:border-neon-blue transition-colors"
          />
        </div>
        <button className="glass rounded-xl px-4 py-3 text-ink-300 hover:text-ink-50 hover:border-neon-blue/40 transition-colors flex items-center gap-2">
          <SlidersHorizontal size={16} />
          <span className="hidden sm:inline text-sm">Filter</span>
        </button>
      </div>

      {/* Grid */}
      {isLoading ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-5">
          {Array.from({ length: 10 }).map((_, i) => <NFTCardSkeleton key={i} />)}
        </div>
      ) : error ? (
        <div className="text-center py-24">
          <p className="text-ink-400 text-lg">Failed to load listings. Please try again.</p>
        </div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-24">
          <div className="text-6xl mb-4">🏙️</div>
          <h2 className="font-display italic text-2xl text-ink-50 mb-2">No listings yet</h2>
          <p className="text-ink-400">
            {search ? 'No NFTs match your search.' : 'Be the first to list an NFT on SuiMarket.'}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-5">
          {filtered.map((listing) => (
            <MarketplaceNFTCard key={listing.objectId} listing={listing} />
          ))}
        </div>
      )}
    </div>
  );
}
