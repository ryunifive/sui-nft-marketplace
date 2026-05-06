'use client';

import { useState } from 'react';
import { X, Tag } from 'lucide-react';
import { useCurrentAccount, useSignAndExecuteTransaction } from '@mysten/dapp-kit';
import toast from 'react-hot-toast';
import { suiClient } from '@/lib/sui-client';
import { makeKioskClient, buildListTransaction } from '@/lib/kiosk';
import { GAS_BUDGET } from '@/lib/constants';

interface Props {
  nftObjectId: string;
  nftName:     string;
  onClose:     () => void;
  onSuccess?:  () => void;
}

const kioskClient = makeKioskClient(suiClient);

export function ListNFTModal({ nftObjectId, nftName, onClose, onSuccess }: Props) {
  const account = useCurrentAccount();
  const { mutateAsync: signAndExecute } = useSignAndExecuteTransaction();
  const [price, setPrice]   = useState('');
  const [loading, setLoading] = useState(false);

  async function handleList() {
    if (!account || !price) return;
    const priceInMist = BigInt(Math.round(parseFloat(price) * 1_000_000_000));
    if (priceInMist <= 0n) {
      toast.error('Price must be greater than 0');
      return;
    }

    setLoading(true);
    const toastId = toast.loading('Building transaction…');
    try {
      const tx = await buildListTransaction({
        suiClient,
        kioskClient,
        sellerAddress: account.address,
        nftObjectId,
        priceInMist,
      });
      tx.setGasBudget(GAS_BUDGET);

      await signAndExecute({ transaction: tx });
      toast.success('NFT listed successfully!', { id: toastId });
      onSuccess?.();
      onClose();
    } catch (e: any) {
      toast.error(e?.message ?? 'Listing failed', { id: toastId });
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
      <div className="glass rounded-2xl w-full max-w-md p-6 space-y-5">
        <div className="flex items-center justify-between">
          <h2 className="font-display italic text-xl text-ink-50">List for Sale</h2>
          <button onClick={onClose} className="text-ink-400 hover:text-ink-50 transition-colors">
            <X size={20} />
          </button>
        </div>

        <p className="text-ink-300 text-sm">
          You are listing <span className="text-ink-50 font-semibold">{nftName}</span> on the Sui Kiosk marketplace.
        </p>

        <div className="space-y-2">
          <label className="text-ink-300 text-xs font-medium uppercase tracking-wider">
            Price (SUI)
          </label>
          <div className="relative">
            <input
              type="number"
              min="0"
              step="0.001"
              value={price}
              onChange={(e) => setPrice(e.target.value)}
              placeholder="0.00"
              className="w-full bg-ink-800 border border-ink-700 rounded-xl px-4 py-3 pr-16 text-ink-50 font-mono focus:outline-none focus:border-neon-blue transition-colors"
            />
            <span className="absolute right-4 top-1/2 -translate-y-1/2 text-ink-400 font-mono text-sm">
              SUI
            </span>
          </div>
          {price && (
            <p className="text-ink-400 text-xs">
              ≈ {(parseFloat(price) * 1_000_000_000).toLocaleString()} MIST
            </p>
          )}
        </div>

        <div className="rounded-xl bg-neon-blue/5 border border-neon-blue/20 p-4 text-xs text-ink-300 space-y-1">
          <p>• Your NFT will be placed in a Sui Kiosk.</p>
          <p>• Buyers can purchase directly on-chain.</p>
          <p>• You can delist at any time from My NFTs.</p>
        </div>

        <button
          onClick={handleList}
          disabled={loading || !price}
          className="btn-neon w-full py-3 flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          <Tag size={16} />
          {loading ? 'Listing…' : 'List NFT'}
        </button>
      </div>
    </div>
  );
}
