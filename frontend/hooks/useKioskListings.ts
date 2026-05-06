'use client';

import { useQuery } from '@tanstack/react-query';
import { suiClient } from '@/lib/sui-client';
import { makeKioskClient } from '@/lib/kiosk';
import { NFT_TYPE } from '@/lib/constants';
import type { MarketListing } from '@/types';

const kioskClient = makeKioskClient(suiClient);

export function useKioskListings() {
  return useQuery<MarketListing[]>({
    queryKey: ['kiosk-listings'],
    queryFn:  fetchAllListings,
    staleTime: 30_000,
    refetchInterval: 60_000,
  });
}

async function fetchAllListings(): Promise<MarketListing[]> {
  const listings: MarketListing[] = [];

  // Query all Kiosk objects on the network (paginated)
  let cursor: string | null | undefined = undefined;
  let hasNextPage = true;

  while (hasNextPage) {
    const page = await suiClient.queryObjects({
      filter:  { StructType: '0x2::kiosk::Kiosk' },
      options: { showContent: true, showOwner: true },
      cursor:  cursor ?? undefined,
      limit:   50,
    });

    for (const item of page.data) {
      const kioskId  = item.data?.objectId;
      const owner    = (item.data?.owner as any)?.AddressOwner
                    ?? (item.data?.owner as any)?.Shared?.initial_shared_version
                    ?? '';
      if (!kioskId) continue;

      try {
        const kioskItems = await kioskClient.getKiosk({
          id:      kioskId,
          options: {
            withListingPrices: true,
            withKioskFields:   true,
          },
        });

        for (const kioskItem of kioskItems.items) {
          if (kioskItem.type !== NFT_TYPE) continue;
          if (!kioskItem.listing) continue;

          const nftDetail = await suiClient.getObject({
            id:      kioskItem.objectId,
            options: { showContent: true, showDisplay: true },
          });

          const display = (nftDetail.data?.display as any)?.data ?? {};
          const content = (nftDetail.data?.content as any)?.fields ?? {};

          listings.push({
            objectId: kioskItem.objectId,
            kioskId,
            seller:   kioskItems.ownerAddress ?? owner,
            price:    BigInt(kioskItem.listing.price ?? '0'),
            metadata: {
              name:        display.name        ?? content.name        ?? 'Unnamed',
              description: display.description ?? content.description ?? '',
              image_url:   display.image_url   ?? content.image_url   ?? '',
              creator:     content.creator     ?? '',
              royalty_bps: Number(content.royalty_bps ?? 0),
            },
          });
        }
      } catch {
        // Skip kiosks we can't read
      }
    }

    cursor      = page.nextCursor;
    hasNextPage = page.hasNextPage;

    // Safety cap for development — remove in production
    if (listings.length > 200) break;
  }

  return listings;
}
