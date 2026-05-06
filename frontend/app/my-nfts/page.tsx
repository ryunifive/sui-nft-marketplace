'use client';

import { useState } from 'react';
import { useCurrentAccount } from '@mysten/dapp-kit';
import { useMyNFTs } from '@/hooks/useMyNFTs';
import { MyNFTCard, NFTCardSkeleton } from '@/components/nft/NFTCard';
import { ListNFTModal } from '@/components/nft/ListNFTModal';
import { useQueryClient } from '@tanstack/react-query';
import type { NFTObject } from '@/types';
import Link from 'next/link';
import { PlusCircle } from 'lucide-react';

export default function MyNFTsPage() {
  const account      = useCurrentAccount();
  const queryClient  = useQueryClient();
  const { data: nfts, isLoading } = useMyNFTs();

  const [listTarget, setListTarget] = useState<NFTObject | null>(null);

  if (!account) {
    return (
      <div className="max-w-7xl mx-auto px-6 py-24 text-center">
        <div className="text-6xl mb-4">🔒</div>
        <h2 className="font-display italic text-3xl text-ink-50 mb-3">Connect your wallet</h2>
        <p className="text-ink-400">Connect a Sui wallet to view and manage your NFTs.</p>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-6 py-12">
      <div className="flex items-center justify-between mb-10">
        <div>
          <h1 className="font-display italic text-5xl text-ink-50 mb-2">
            My <span className="gradient-text">NFTs</span>
          </h1>
          <p className="text-ink-400 font-mono text-sm">
            {account.address.slice(0, 10)}…{account.address.slice(-6)}
          </p>
        </div>
        <Link href="/create" className="btn-neon px-5 py-2.5 flex items-center gap-2 text-sm font-medium">
          <PlusCircle size={16} />
          Create
        </Link>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-5">
          {Array.from({ length: 8 }).map((_, i) => <NFTCardSkeleton key={i} />)}
        </div>
      ) : !nfts || nfts.length === 0 ? (
        <div className="text-center py-24 glass rounded-3xl">
          <div className="text-6xl mb-4">🎨</div>
          <h2 className="font-display italic text-2xl text-ink-50 mb-2">No NFTs yet</h2>
          <p className="text-ink-400 mb-6">You don't own any SuiMarket NFTs. Start by creating one.</p>
          <Link href="/create" className="btn-neon px-8 py-3 inline-block font-medium">
            Create your first NFT
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-5">
          {nfts.map((nft) => (
            <MyNFTCard
              key={nft.objectId}
              nft={nft}
              onList={() => setListTarget(nft)}
            />
          ))}
        </div>
      )}

      {listTarget && (
        <ListNFTModal
          nftObjectId={listTarget.objectId}
          nftName={listTarget.metadata.name}
          onClose={() => setListTarget(null)}
          onSuccess={() => queryClient.invalidateQueries({ queryKey: ['my-nfts'] })}
        />
      )}
    </div>
  );
}
