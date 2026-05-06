'use client';

import { useCurrentAccount } from '@mysten/dapp-kit';
import { useQuery } from '@tanstack/react-query';
import { suiClient } from '@/lib/sui-client';
import { NFT_TYPE } from '@/lib/constants';
import type { NFTObject } from '@/types';

export function useMyNFTs() {
  const account = useCurrentAccount();

  return useQuery<NFTObject[]>({
    queryKey: ['my-nfts', account?.address],
    enabled:  !!account?.address,
    queryFn:  async () => {
      if (!account?.address) return [];

      const objects = await suiClient.getOwnedObjects({
        owner:   account.address,
        filter:  { StructType: NFT_TYPE },
        options: { showContent: true, showDisplay: true },
      });

      return objects.data.map((item) => {
        const obj     = item.data!;
        const display = (obj.display as any)?.data ?? {};
        const content = (obj.content as any)?.fields ?? {};

        return {
          objectId: obj.objectId,
          digest:   obj.digest,
          metadata: {
            name:        display.name        ?? content.name        ?? 'Unnamed',
            description: display.description ?? content.description ?? '',
            image_url:   display.image_url   ?? content.image_url   ?? '',
            creator:     content.creator     ?? '',
            royalty_bps: Number(content.royalty_bps ?? 0),
          },
        } satisfies NFTObject;
      });
    },
    staleTime: 30_000,
  });
}
