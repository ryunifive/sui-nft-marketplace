import { getFullnodeUrl } from '@mysten/sui/client';

export const NETWORK = (process.env.NEXT_PUBLIC_SUI_NETWORK ?? 'testnet') as
  | 'mainnet'
  | 'testnet'
  | 'devnet'
  | 'localnet';

export const SUI_RPC_URL =
  process.env.NEXT_PUBLIC_SUI_RPC_URL ?? getFullnodeUrl(NETWORK);

// Deployed package ID — set in .env.local after `sui client publish`
export const PACKAGE_ID = process.env.NEXT_PUBLIC_PACKAGE_ID ?? '0x0';

// The fully-qualified type of your NFT, used for Kiosk queries
export const NFT_TYPE = `${PACKAGE_ID}::nft::SuiMarketNFT`;

// Gas budget (in MIST) for transactions
export const GAS_BUDGET = 50_000_000n;

// Pinata gateway
export const PINATA_GATEWAY = 'https://gateway.pinata.cloud/ipfs/';
