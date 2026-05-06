'use client';

import { useState, useCallback } from 'react';
import { useDropzone } from 'react-dropzone';
import { useCurrentAccount, useSignAndExecuteTransaction } from '@mysten/dapp-kit';
import { Transaction } from '@mysten/sui/transactions';
import toast from 'react-hot-toast';
import Image from 'next/image';
import { Upload, ImageIcon, Loader2, CheckCircle2, AlertCircle } from 'lucide-react';
import { uploadFileToPinata, cidToUrl } from '@/lib/pinata';
import { PACKAGE_ID, GAS_BUDGET } from '@/lib/constants';

type Step = 'form' | 'uploading' | 'minting' | 'done';

export default function CreatePage() {
  const account = useCurrentAccount();
  const { mutateAsync: signAndExecute } = useSignAndExecuteTransaction();

  const [step, setStep] = useState<Step>('form');
  const [preview, setPreview] = useState<string | null>(null);
  const [file, setFile]       = useState<File | null>(null);
  const [name, setName]               = useState('');
  const [description, setDescription] = useState('');
  const [royalty, setRoyalty]         = useState('500');
  const [mintedId, setMintedId]       = useState<string | null>(null);

  // ── Dropzone ──
  const onDrop = useCallback((accepted: File[]) => {
    const f = accepted[0];
    if (!f) return;
    setFile(f);
    setPreview(URL.createObjectURL(f));
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: { 'image/*': [] },
    maxFiles: 1,
    maxSize: 20 * 1024 * 1024, // 20 MB
  });

  // ── Mint ──
  async function handleMint() {
    if (!account)      return toast.error('Connect your wallet first');
    if (!file)         return toast.error('Please upload an image');
    if (!name.trim())  return toast.error('Name is required');

    try {
      // 1. Upload image to Pinata
      setStep('uploading');
      const cid      = await uploadFileToPinata(file);
      const imageUrl = cidToUrl(cid);

      // 2. Mint on Sui
      setStep('minting');
      const tx = new Transaction();
      tx.moveCall({
        target: `${PACKAGE_ID}::nft::mint`,
        arguments: [
          tx.pure.vector('u8', Array.from(new TextEncoder().encode(name.trim()))),
          tx.pure.vector('u8', Array.from(new TextEncoder().encode(description.trim()))),
          tx.pure.vector('u8', Array.from(new TextEncoder().encode(imageUrl))),
          tx.pure.u16(Math.min(10_000, Math.max(0, parseInt(royalty, 10)))),
        ],
      });
      tx.setGasBudget(GAS_BUDGET);

      const result = await signAndExecute({
        transaction: tx,
      });

      // Try to extract the NFT object ID from effects
      const created = (result as any)?.effects?.created?.[0]?.reference?.objectId
                   ?? (result as any)?.objectChanges?.find((c: any) => c.type === 'created')?.objectId
                   ?? null;

      setMintedId(created);
      setStep('done');
      toast.success('NFT minted successfully! 🎉');
    } catch (e: any) {
      toast.error(e?.message ?? 'Minting failed');
      setStep('form');
    }
  }

  // ── Done state ──
  if (step === 'done') {
    return (
      <div className="max-w-lg mx-auto px-6 py-24 text-center">
        <div className="w-20 h-20 rounded-full bg-green-500/10 flex items-center justify-center mx-auto mb-6">
          <CheckCircle2 size={40} className="text-green-400" />
        </div>
        <h1 className="font-display italic text-4xl text-ink-50 mb-3">NFT Minted!</h1>
        <p className="text-ink-300 mb-8">
          Your NFT is now on the Sui blockchain. You can view it in "My NFTs" and list it for sale.
        </p>
        {preview && (
          <div className="rounded-2xl overflow-hidden mb-8 aspect-square max-w-xs mx-auto relative">
            <Image src={preview} alt={name} fill className="object-cover" unoptimized />
          </div>
        )}
        <div className="flex gap-3 justify-center">
          <a
            href="/my-nfts"
            className="btn-neon px-6 py-3 inline-flex items-center gap-2 font-medium"
          >
            View My NFTs
          </a>
          <button
            onClick={() => {
              setStep('form');
              setPreview(null);
              setFile(null);
              setName('');
              setDescription('');
              setRoyalty('500');
              setMintedId(null);
            }}
            className="px-6 py-3 rounded-xl border border-ink-700 text-ink-200 hover:border-neon-blue transition-colors"
          >
            Mint Another
          </button>
        </div>
      </div>
    );
  }

  const isProcessing = step === 'uploading' || step === 'minting';

  return (
    <div className="max-w-4xl mx-auto px-6 py-12">
      <div className="mb-10">
        <h1 className="font-display italic text-5xl text-ink-50 mb-3">
          Create <span className="gradient-text">NFT</span>
        </h1>
        <p className="text-ink-400">Upload your artwork and mint it as a Sui NFT in one step.</p>
      </div>

      {!account && (
        <div className="glass rounded-2xl p-5 mb-8 flex items-center gap-3 border-yellow-500/20">
          <AlertCircle size={20} className="text-yellow-400 flex-shrink-0" />
          <p className="text-ink-300 text-sm">
            Connect your wallet to mint NFTs.
          </p>
        </div>
      )}

      <div className="grid md:grid-cols-2 gap-8">
        {/* Left – Image upload */}
        <div>
          <label className="block text-xs text-ink-400 uppercase tracking-wider mb-3 font-medium">
            Artwork *
          </label>
          <div
            {...getRootProps()}
            className={`relative aspect-square rounded-2xl border-2 border-dashed cursor-pointer transition-all overflow-hidden
              ${isDragActive
                ? 'border-neon-blue bg-neon-blue/5'
                : 'border-ink-700 hover:border-ink-500 bg-ink-800/50'
              }`}
          >
            <input {...getInputProps()} />
            {preview ? (
              <Image src={preview} alt="preview" fill className="object-cover" unoptimized />
            ) : (
              <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 text-ink-400">
                <ImageIcon size={40} className="opacity-40" />
                <div className="text-center px-4">
                  <p className="font-medium text-ink-300">
                    {isDragActive ? 'Drop it!' : 'Drag & drop your image'}
                  </p>
                  <p className="text-xs mt-1">PNG, JPG, GIF, SVG — max 20 MB</p>
                </div>
                <div className="flex items-center gap-2 px-4 py-2 rounded-lg border border-ink-600 text-sm text-ink-300 hover:border-neon-blue transition-colors">
                  <Upload size={14} />
                  Browse files
                </div>
              </div>
            )}
          </div>
          {file && (
            <p className="text-ink-400 text-xs mt-2 font-mono truncate">
              {file.name} ({(file.size / 1024 / 1024).toFixed(2)} MB)
            </p>
          )}
        </div>

        {/* Right – Metadata form */}
        <div className="space-y-5">
          <FormField label="Name *">
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Cosmic Horizon #1"
              maxLength={100}
              className="input-field"
            />
          </FormField>

          <FormField label="Description">
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Describe your NFT…"
              rows={4}
              maxLength={500}
              className="input-field resize-none"
            />
            <p className="text-ink-500 text-xs text-right mt-1">{description.length}/500</p>
          </FormField>

          <FormField label="Royalty (basis points)" hint="500 = 5%. Max 10,000.">
            <input
              type="number"
              value={royalty}
              onChange={(e) => setRoyalty(e.target.value)}
              min={0}
              max={10000}
              className="input-field"
            />
          </FormField>

          {/* Upload progress */}
          {isProcessing && (
            <div className="glass rounded-xl p-4 flex items-center gap-3">
              <Loader2 size={18} className="text-neon-blue animate-spin flex-shrink-0" />
              <div>
                <p className="text-ink-50 text-sm font-medium">
                  {step === 'uploading' ? 'Uploading to IPFS…' : 'Minting on Sui…'}
                </p>
                <p className="text-ink-400 text-xs">
                  {step === 'uploading'
                    ? 'Pinning your image to Pinata IPFS'
                    : 'Please approve the transaction in your wallet'}
                </p>
              </div>
            </div>
          )}

          <button
            onClick={handleMint}
            disabled={isProcessing || !account}
            className="btn-neon w-full py-4 flex items-center justify-center gap-2 font-semibold text-base disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isProcessing ? (
              <>
                <Loader2 size={18} className="animate-spin" />
                {step === 'uploading' ? 'Uploading…' : 'Minting…'}
              </>
            ) : (
              'Mint NFT'
            )}
          </button>

          <p className="text-ink-500 text-xs text-center">
            Your image will be pinned to IPFS via Pinata, then the NFT is minted on Sui.
          </p>
        </div>
      </div>

      <style jsx>{`
        .input-field {
          width: 100%;
          background: rgb(22 22 58 / 0.5);
          border: 1px solid rgb(42 42 82);
          border-radius: 12px;
          padding: 12px 16px;
          color: rgb(245 245 247);
          outline: none;
          font-family: 'DM Sans', sans-serif;
          transition: border-color 0.2s;
        }
        .input-field:focus {
          border-color: #4F6EF7;
        }
        .input-field::placeholder {
          color: rgb(120 120 160);
        }
      `}</style>
    </div>
  );
}

function FormField({
  label,
  hint,
  children,
}: {
  label: string;
  hint?: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <div className="flex items-baseline justify-between mb-2">
        <label className="text-xs text-ink-400 uppercase tracking-wider font-medium">{label}</label>
        {hint && <span className="text-ink-500 text-xs">{hint}</span>}
      </div>
      {children}
    </div>
  );
}
