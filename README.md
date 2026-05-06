# SuiMarket — Decentralized NFT Marketplace

A fully decentralized, multi-merchant NFT marketplace built on the **Sui blockchain** using the native **Kiosk standard** for trustless trading. No backend. No custodian. Just wallets and the chain.

---

## ✨ Features

- **Wallet-centric** — Connect any Sui wallet (Sui Wallet, OKX, Martian, etc.) via `@mysten/dapp-kit`
- **Mint** — Upload artwork to Pinata IPFS and mint on-chain in one flow
- **Kiosk Trading** — List and purchase NFTs via the native Sui Kiosk primitive (no custom marketplace contract)
- **Cloudflare Pages** — Edge-deployed Next.js app with `@cloudflare/next-on-pages`
- **Beautiful UI** — Dark, editorial aesthetic inspired by OpenSea / Rarible

---

## 🗂 Project Structure

```
sui-nft-marketplace/
├── move/                       # Sui Move smart contract
│   ├── Move.toml
│   └── sources/
│       └── nft.move            # SuiMarketNFT + mint entry function
│
└── frontend/                   # Next.js 14 App Router
    ├── app/
    │   ├── layout.tsx           # Root layout + Providers
    │   ├── providers.tsx        # SuiClientProvider, WalletProvider, QueryClient
    │   ├── globals.css
    │   ├── page.tsx             # Homepage / hero
    │   ├── marketplace/page.tsx # Browse listings
    │   ├── create/page.tsx      # Mint NFT
    │   ├── my-nfts/page.tsx     # View + list owned NFTs
    │   └── nft/[id]/page.tsx    # NFT detail + buy
    ├── components/
    │   ├── layout/Navbar.tsx
    │   └── nft/
    │       ├── NFTCard.tsx
    │       └── ListNFTModal.tsx
    ├── hooks/
    │   ├── useMyNFTs.ts         # Owned NFT query
    │   └── useKioskListings.ts  # Marketplace listings query
    ├── lib/
    │   ├── constants.ts         # Network config, PACKAGE_ID
    │   ├── sui-client.ts        # SuiClient singleton
    │   ├── kiosk.ts             # KioskClient + PTB builders
    │   └── pinata.ts            # IPFS upload helpers
    ├── types/index.ts
    ├── .env.example
    ├── next.config.js
    ├── tailwind.config.js
    └── wrangler.toml
```

---

## 🚀 Quick Start

### Prerequisites

| Tool | Version |
|------|---------|
| Node.js | ≥ 18 |
| Sui CLI | latest (`cargo install --locked --git https://github.com/MystenLabs/sui.git --branch testnet sui`) |
| Pinata account | [pinata.cloud](https://pinata.cloud) (free tier is fine) |

---

### 1. Publish the Move contract

```bash
cd move

# Switch to testnet
sui client switch --env testnet

# Request testnet SUI (faucet)
sui client faucet

# Publish
sui client publish --gas-budget 200000000
```

Copy the **Package ID** from the output (the `Published Objects` section — look for the object with type `package`).

---

### 2. Configure the frontend

```bash
cd frontend
cp .env.example .env.local
```

Edit `.env.local`:

```env
NEXT_PUBLIC_PACKAGE_ID=0xYOUR_PACKAGE_ID_FROM_STEP_1
NEXT_PUBLIC_SUI_NETWORK=testnet

NEXT_PUBLIC_PINATA_JWT=your_pinata_jwt_token
```

Get your Pinata JWT from: **Pinata Dashboard → API Keys → New Key → Admin → generate JWT**

---

### 3. Install & run locally

```bash
cd frontend
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

---

## ☁️ Deploy to Cloudflare Pages

### Option A — Cloudflare Dashboard (recommended for first deploy)

1. Push this repo to GitHub / GitLab.
2. In Cloudflare Dashboard → **Pages** → **Create a project** → **Connect to Git**.
3. Set build settings:
   - **Framework preset**: `Next.js`
   - **Build command**: `npm run pages:build`
   - **Build output directory**: `.vercel/output/static`
   - **Root directory**: `frontend`
4. Add environment variables (same as `.env.local` above).
5. Deploy!

### Option B — Wrangler CLI

```bash
cd frontend
npm install
npm run deploy   # builds + deploys in one command
```

Make sure you're logged in: `wrangler login`.

---

## 🏗 Architecture

### Smart Contract (`nft.move`)

- **`SuiMarketNFT`** — `key + store` object (Kiosk-compatible by default)
- **`init()`** — publishes a `Display` so wallets show rich metadata
- **`mint()`** — public entry, mints an NFT to the caller

### Trading Flow (Sui Kiosk)

```
Seller                         Kiosk                         Buyer
  │                              │                              │
  │──place(nft)─────────────────>│                              │
  │──list(nft, price)───────────>│                              │
  │                              │<─────purchase(nft, coin)─────│
  │                              │──transfer(nft)──────────────>│
  │<──────────────────profits────│                              │
```

No custom marketplace contract is required — everything goes through `0x2::kiosk`.

### Kiosk Library

We use `@mysten/kiosk` (`KioskClient` + `KioskTransaction`) which:
- Creates personal Kiosks for first-time sellers automatically
- Resolves `TransferPolicy` rules (royalties etc.) on purchase
- Generates Programmable Transaction Blocks (PTBs) that are signed client-side

---

## 🔑 Key Dependencies

| Package | Purpose |
|---------|---------|
| `@mysten/dapp-kit` | Wallet connect, transaction signing |
| `@mysten/sui` | SuiClient, Transaction builder |
| `@mysten/kiosk` | KioskClient, KioskTransaction |
| `@tanstack/react-query` | Data fetching & caching |
| `react-dropzone` | Image upload UX |
| `react-hot-toast` | Notifications |
| `framer-motion` | Animations |
| `@cloudflare/next-on-pages` | Cloudflare edge adapter |

---

## 🔧 Customisation

### Change network

In `.env.local`:
```env
NEXT_PUBLIC_SUI_NETWORK=mainnet
```

### Add royalty enforcement

Deploy a `TransferPolicy` for your NFT type using the Sui Kiosk SDK's `TransferPolicyTransaction`. The `buildBuyTransaction` helper in `lib/kiosk.ts` already calls `purchaseAndResolve` which will honour any rules you attach.

### Add more NFT types

Update `NFT_TYPE` in `lib/constants.ts`. The rest of the code is type-parameterised via the constant.

---

## 📄 License

MIT
