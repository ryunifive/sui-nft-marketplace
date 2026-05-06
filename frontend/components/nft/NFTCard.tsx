'use client';

import Image from 'next/image';
import Link from 'next/link';
import { Heart, Tag } from 'lucide-react';
import type { NFTObject, MarketListing } from '@/types';

function mistsToSui(mist: bigint): string {
  return (Number(mist) / 1_000_000_000).toFixed(4);
}

// ─── Marketplace card (with price) ──────────────────────────────────────────
export function MarketplaceNFTCard({ listing }: { listing: MarketListing }) {
  return (
    <Link href={`/nft/${listing.objectId}`} className="nft-card block rounded-2xl overflow-hidden glass group">
      <div className="relative aspect-square overflow-hidden bg-ink-800">
        {listing.metadata.image_url ? (
          <Image
            src={listing.metadata.image_url}
            alt={listing.metadata.name}
            fill
            className="object-cover group-hover:scale-105 transition-transform duration-500"
            unoptimized
          />
        ) : (
          <PlaceholderImage />
        )}
        <div className="absolute top-3 right-3 opacity-0 group-hover:opacity-100 transition-opacity">
          <button className="w-8 h-8 rounded-full glass flex items-center justify-center text-ink-300 hover:text-pink-400 transition-colors">
            <Heart size={14} />
          </button>
        </div>
      </div>

      <div className="p-4">
        <p className="text-ink-400 text-xs truncate font-mono mb-1">
          {listing.seller.slice(0, 8)}…{listing.seller.slice(-4)}
        </p>
        <h3 className="font-semibold text-ink-50 truncate mb-3">{listing.metadata.name}</h3>
        <div className="flex items-center justify-between">
          <div>
            <p className="text-ink-400 text-xs mb-0.5">Price</p>
            <p className="font-mono text-neon-blue font-semibold">
              {mistsToSui(listing.price)} SUI
            </p>
          </div>
          <div className="flex items-center gap-1.5 bg-neon-blue/10 text-neon-blue text-xs px-3 py-1.5 rounded-full">
            <Tag size={11} />
            <span>Buy now</span>
          </div>
        </div>
      </div>
    </Link>
  );
}

// ─── My NFT card (no price, shows "List" action) ────────────────────────────
export function MyNFTCard({
  nft,
  onList,
}: {
  nft: NFTObject;
  onList?: (objectId: string) => void;
}) {
  return (
    <div className="nft-card rounded-2xl overflow-hidden glass">
      <div className="relative aspect-square overflow-hidden bg-ink-800 group">
        {nft.metadata.image_url ? (
          <Image
            src={nft.metadata.image_url}
            alt={nft.metadata.name}
            fill
            className="object-cover group-hover:scale-105 transition-transform duration-500"
            unoptimized
          />
        ) : (
          <PlaceholderImage />
        )}
      </div>

      <div className="p-4">
        <h3 className="font-semibold text-ink-50 truncate mb-1">{nft.metadata.name}</h3>
        <p className="text-ink-400 text-xs truncate mb-3 font-mono">{nft.objectId.slice(0, 20)}…</p>
        {onList && (
          <button
            onClick={() => onList(nft.objectId)}
            className="btn-neon w-full py-2 text-sm font-medium"
          >
            List for Sale
          </button>
        )}
      </div>
    </div>
  );
}

// ─── Skeleton card ───────────────────────────────────────────────────────────
export function NFTCardSkeleton() {
  return (
    <div className="rounded-2xl overflow-hidden glass">
      <div className="aspect-square shimmer" />
      <div className="p-4 space-y-2">
        <div className="h-3 w-1/2 shimmer rounded" />
        <div className="h-4 w-3/4 shimmer rounded" />
        <div className="h-8 w-full shimmer rounded mt-3" />
      </div>
    </div>
  );
}

// ─── Placeholder ─────────────────────────────────────────────────────────────
function PlaceholderImage() {
  return (
    <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-ink-800 to-ink-700">
      <span className="text-4xl opacity-30">🖼️</span>
    </div>
  );
}
