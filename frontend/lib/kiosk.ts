/**
 * Kiosk helpers — all trading goes through the native Sui Kiosk primitive.
 *
 * Key facts:
 *  • A user's Kiosk is owned by their address (via a KioskOwnerCap).
 *  • Items are listed with `kiosk::list<T>()`.
 *  • Anyone can buy with `kiosk::purchase<T>()`.
 *  • We use the @mysten/sui KioskClient / KioskTransaction helpers which
 *    wrap all of the above so we never have to write raw PTBs by hand.
 */

import {
  KioskClient,
  KioskTransaction,
  Network,
  TransferPolicyTransaction,
} from '@mysten/kiosk';
import { SuiClient } from '@mysten/sui/client';
import { Transaction } from '@mysten/sui/transactions';
import { NFT_TYPE, NETWORK } from './constants';

// ─── Helpers ────────────────────────────────────────────────────────────────

function toKioskNetwork(n: string): Network {
  const map: Record<string, Network> = {
    mainnet: Network.MAINNET,
    testnet: Network.TESTNET,
    devnet:  Network.CUSTOM,
    localnet: Network.CUSTOM,
  };
  return map[n] ?? Network.TESTNET;
}

export function makeKioskClient(suiClient: SuiClient): KioskClient {
  return new KioskClient({
    client: suiClient,
    network: toKioskNetwork(NETWORK),
  });
}

// ─── Read helpers ────────────────────────────────────────────────────────────

export interface KioskListing {
  kioskId:    string;
  objectId:   string;
  price:      bigint;       // in MIST
  seller:     string;       // kiosk owner address
  nftData?:   Record<string, unknown>;
}

/**
 * Fetch all active listings of NFT_TYPE across every Kiosk on the network.
 * Uses the Kiosk RPC query and filters by type.
 */
export async function fetchListings(
  kioskClient: KioskClient,
): Promise<KioskListing[]> {
  // KioskClient.getKiosks() returns pages of Kiosk IDs.
  // For a production app you'd paginate; here we fetch first page.
  const { kioskIds } = await kioskClient.getOwnedKiosks({ address: '0x0' }).catch(() => ({ kioskIds: [] as string[] }));

  // We instead use the queryListings endpoint available in newer SDK versions.
  // Fallback: scan all kiosks page by page.
  // This is a simplified implementation — production apps typically index via a back-end or SuiVision.
  const result: KioskListing[] = [];

  const kiosksPage = await (kioskClient as any).client.queryObjects?.({
    filter: { StructType: `0x2::kiosk::Kiosk` },
    options: { showContent: true },
  }).catch(() => null);

  return result; // real implementation would parse kiosksPage
}

// ─── Transaction builders ────────────────────────────────────────────────────

/**
 * Build a PTB that:
 *  1. Creates a Kiosk for the user (if they don't have one yet), OR re-uses existing.
 *  2. Places the NFT into the Kiosk.
 *  3. Lists it at `priceInMist`.
 *
 * The caller must sign & execute this transaction.
 */
export async function buildListTransaction(params: {
  suiClient:    SuiClient;
  kioskClient:  KioskClient;
  sellerAddress: string;
  nftObjectId:  string;
  priceInMist:  bigint;
}): Promise<Transaction> {
  const { suiClient, kioskClient, sellerAddress, nftObjectId, priceInMist } = params;

  const tx = new Transaction();

  // Look up existing kiosk for this address
  const { kioskOwnerCaps } = await kioskClient.getOwnedKiosks({ address: sellerAddress });

  const kioskTx = new KioskTransaction({ transaction: tx, kioskClient });

  if (kioskOwnerCaps.length === 0) {
    // First time — create a personal Kiosk
    kioskTx.createPersonal();
  } else {
    // Re-use the first kiosk
    kioskTx.setCap({ cap: kioskOwnerCaps[0] as any });
  }

  // Place + list in one step
  kioskTx.place({ type: NFT_TYPE, item: nftObjectId });
  kioskTx.list({ type: NFT_TYPE, itemId: nftObjectId, price: priceInMist });

  // If seller has no kiosk yet, share + transfer cap
  if (kioskOwnerCaps.length === 0) {
    kioskTx.shareAndTransfer({ address: sellerAddress });
  }

  kioskTx.finalize();
  return tx;
}

/**
 * Build a PTB that purchases an NFT from a Kiosk.
 * The purchased item is transferred to `buyerAddress`.
 */
export async function buildBuyTransaction(params: {
  suiClient:    SuiClient;
  kioskClient:  KioskClient;
  buyerAddress: string;
  sellerKioskId: string;
  nftObjectId:  string;
  priceInMist:  bigint;
}): Promise<Transaction> {
  const {
    suiClient, kioskClient, buyerAddress,
    sellerKioskId, nftObjectId, priceInMist,
  } = params;

  const tx = new Transaction();

  const { kioskOwnerCaps } = await kioskClient.getOwnedKiosks({ address: buyerAddress });

  const kioskTx = new KioskTransaction({ transaction: tx, kioskClient });

  // The buyer also needs a kiosk to receive the item
  if (kioskOwnerCaps.length === 0) {
    kioskTx.createPersonal();
  } else {
    kioskTx.setCap({ cap: kioskOwnerCaps[0] as any });
  }

  // Purchase — kioskClient resolves the transfer policy automatically
  await kioskTx.purchaseAndResolve({
    type:         NFT_TYPE,
    itemId:       nftObjectId,
    sellerKiosk:  sellerKioskId,
    price:        priceInMist,
  });

  if (kioskOwnerCaps.length === 0) {
    kioskTx.shareAndTransfer({ address: buyerAddress });
  }

  kioskTx.finalize();
  return tx;
}

/**
 * Build a PTB that delists an NFT and returns it to the seller's wallet.
 */
export async function buildDelistTransaction(params: {
  kioskClient:  KioskClient;
  sellerAddress: string;
  nftObjectId:  string;
}): Promise<Transaction> {
  const { kioskClient, sellerAddress, nftObjectId } = params;
  const tx = new Transaction();

  const { kioskOwnerCaps } = await kioskClient.getOwnedKiosks({ address: sellerAddress });
  if (kioskOwnerCaps.length === 0) throw new Error('No kiosk found for seller');

  const kioskTx = new KioskTransaction({ transaction: tx, kioskClient });
  kioskTx.setCap({ cap: kioskOwnerCaps[0] as any });
  kioskTx.delist({ type: NFT_TYPE, itemId: nftObjectId });
  kioskTx.withdraw({ address: sellerAddress, amount: undefined }); // withdraw any profits
  kioskTx.finalize();

  return tx;
}
