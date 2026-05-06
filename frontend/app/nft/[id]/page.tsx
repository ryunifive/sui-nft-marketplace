'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import Image from 'next/image';
import { useCurrentAccount, useSignAndExecuteTransaction } from '@mysten/dapp-kit';
import { useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { ArrowLeft, ShoppingCart, User, ExternalLink, Tag } from 'lucide-react';
import Link from 'next/link';
import { suiClient } from '@/lib/sui-client';
import { makeKioskClient, buildBuyTransaction } from '@/lib/kiosk';
import { GAS_BUDGET, NETWORK } from '@/lib/constants';
import { NFTCardSkeleton } from '@/components/nft/NFTCard';
import type { MarketListing, NFTMetadata } from '@/types';
import { useKioskListings } from '@/hooks/useKioskListings';

const kioskClient = makeKioskClient(suiClient);

function mistsToSui(mist: bigint) {
  return (Number(mist) / 1_000_000_000).toFixed(4);
}

function explorerUrl(objectId: string) {
  const base = NETWORK === 'mainnet'
    ? 'https://suiexplorer.com/object'
    : `https://suiexplorer.com/object`;
  return `${base}/${objectId}?network=${NETWORK}`;
}

export default function NFTDetailPage() {
  const { id } = useParams<{ id: string }>();
  const account = useCurrentAccount();
  const queryClient = useQueryClient();
  const { mutateAsync: signAndExecute } = useSignAndExecuteTransaction();
  const { data: listings } = useKioskListings();

  const [nftMeta, setNftMeta] = useState<NFTMetadata | null>(null);
  const [loading, setLoading] = useState(true);
  const [buying, setBuying]   = useState(false);

  // Find listing from cache if available
  const listing = listings?.find((l) => l.objectId === id);

  useEffect(() => {
    async function fetchNFT() {
      try {
        const res = await suiClient.getObject({
          id,
          options: { showContent: true, showDisplay: true },
        });
        const display = (res.data?.display as any)?.data ?? {};
        const content = (res.data?.content as any)?.fields ?? {};
        setNftMeta({
          name:        display.name        ?? content.name        ?? 'Unnamed',
          description: display.description ?? content.description ?? '',
          image_url:   display.image_url   ?? content.image_url   ?? '',
          creator:     content.creator     ?? '',
          royalty_bps: Number(content.royalty_bps ?? 0),
        });
      } catch {
        // ignore
      } finally {
        setLoading(false);
      }
    }
    fetchNFT();
  }, [id]);

  async function handleBuy() {
    if (!account || !listing) return;
    if (account.address === listing.seller) {
      toast.error("You can't buy your own listing");
      return;
    }
    setBuying(true);
    const toastId = toast.loading('Preparing purchase…');
    try {
      const tx = await buildBuyTransaction({
        suiClient,
        kioskClient,
        buyerAddress:  account.address,
        sellerKioskId: listing.kioskId,
        nftObjectId:   listing.objectId,
        priceInMist:   listing.price,
      });
      tx.setGasBudget(GAS_BUDGET);
      await signAndExecute({ transaction: tx });
      toast.success('Purchase successful! 🎉', { id: toastId });
      queryClient.invalidateQueries({ queryKey: ['kiosk-listings'] });
      queryClient.invalidateQueries({ queryKey: ['my-nfts'] });
    } catch (e: any) {
      toast.error(e?.message ?? 'Purchase failed', { id: toastId });
    } finally {
      setBuying(false);
    }
  }

  const meta = nftMeta ?? listing?.metadata;

  return (
    <div className="max-w-6xl mx-auto px-6 py-12">
      <Link
        href="/marketplace"
        className="inline-flex items-center gap-2 text-ink-400 hover:text-ink-50 transition-colors mb-10 text-sm"
      >
        <ArrowLeft size={16} />
        Back to Marketplace
      </Link>

      {loading && !meta ? (
        <div className="grid md:grid-cols-2 gap-10">
          <NFTCardSkeleton />
          <div className="space-y-4">
            {Array.from({ length: 5 }).map((_, i) => (
              <div key={i} className="h-10 shimmer rounded-xl" />
            ))}
          </div>
        </div>
      ) : !meta ? (
        <div className="text-center py-24">
          <p className="text-ink-400 text-lg">NFT not found.</p>
        </div>
      ) : (
        <div className="grid md:grid-cols-2 gap-10 lg:gap-16">
          {/* Image */}
          <div className="relative aspect-square rounded-2xl overflow-hidden glass">
            {meta.image_url ? (
              <Image
                src={meta.image_url}
                alt={meta.name}
                fill
                className="object-cover"
                unoptimized
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center text-6xl opacity-30 bg-ink-800">🖼️</div>
            )}
          </div>

          {/* Details */}
          <div className="space-y-6">
            <div>
              <h1 className="font-display italic text-4xl text-ink-50 mb-2">{meta.name}</h1>
              {meta.description && (
                <p className="text-ink-300 leading-relaxed">{meta.description}</p>
              )}
            </div>

            {/* Creator */}
            <div className="glass rounded-xl p-4 flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-gradient-to-br from-neon-blue to-neon-violet" />
              <div>
                <p className="text-ink-400 text-xs">Creator</p>
                <p className="text-ink-50 font-mono text-sm">
                  {meta.creator
                    ? `${meta.creator.slice(0, 10)}…${meta.creator.slice(-6)}`
                    : '—'}
                </p>
              </div>
              <User size={16} className="ml-auto text-ink-600" />
            </div>

            {/* Royalty */}
            <div className="flex items-center gap-2 text-sm text-ink-400">
              <Tag size={14} />
              <span>Royalty: {(meta.royalty_bps / 100).toFixed(2)}%</span>
            </div>

            {/* Price & Buy */}
            {listing ? (
              <div className="glass rounded-2xl p-6 space-y-4">
                <div>
                  <p className="text-ink-400 text-xs mb-1">Current price</p>
                  <p className="font-mono text-4xl font-bold text-neon-blue">
                    {mistsToSui(listing.price)} <span className="text-2xl text-ink-300">SUI</span>
                  </p>
                </div>
                <button
                  onClick={handleBuy}
                  disabled={buying || !account || account.address === listing.seller}
                  className="btn-neon w-full py-4 flex items-center justify-center gap-2 font-semibold text-base disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <ShoppingCart size={18} />
                  {buying ? 'Processing…' : account?.address === listing.seller ? 'Your listing' : 'Buy Now'}
                </button>
                {!account && (
                  <p className="text-ink-400 text-xs text-center">Connect wallet to purchase</p>
                )}
                <div className="flex items-center gap-2 text-xs text-ink-500">
                  <User size={12} />
                  <span>
                    Seller: {listing.seller.slice(0, 10)}…{listing.seller.slice(-6)}
                  </span>
                </div>
              </div>
            ) : (
              <div className="glass rounded-2xl p-6 text-center text-ink-400">
                This NFT is not currently listed for sale.
              </div>
            )}

            {/* Explorer link */}
            <a
              href={explorerUrl(id)}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 text-sm text-ink-400 hover:text-neon-blue transition-colors"
            >
              <ExternalLink size={14} />
              View on Sui Explorer
            </a>
          </div>
        </div>
      )}
    </div>
  );
}
