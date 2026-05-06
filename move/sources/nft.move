/// SuiMarket NFT — a simple, display-compatible NFT
/// that works natively with the Sui Kiosk standard.
module sui_market::nft {
    use std::string::{Self, String};
    use sui::display;
    use sui::event;
    use sui::package;

    // ──────────────────────────────────────────────
    // Object types
    // ──────────────────────────────────────────────

    /// The one-time witness used by `sui::package`.
    public struct NFT has drop {}

    /// The NFT itself.  `key + store` makes it
    /// Kiosk-compatible without any extra work.
    public struct SuiMarketNFT has key, store {
        id: UID,
        name: String,
        description: String,
        image_url: String,   // IPFS / Pinata URL
        creator: address,
        royalty_bps: u16,    // basis points (e.g. 500 = 5 %)
    }

    // ──────────────────────────────────────────────
    // Events
    // ──────────────────────────────────────────────

    public struct NFTMinted has copy, drop {
        nft_id: ID,
        name: String,
        creator: address,
    }

    // ──────────────────────────────────────────────
    // Init — runs once at publish time
    // ──────────────────────────────────────────────

    fun init(witness: NFT, ctx: &mut TxContext) {
        let publisher = package::claim(witness, ctx);

        // On-chain display so wallets / explorers render the NFT nicely.
        let mut display = display::new<SuiMarketNFT>(&publisher, ctx);
        display::add(&mut display, string::utf8(b"name"),        string::utf8(b"{name}"));
        display::add(&mut display, string::utf8(b"description"), string::utf8(b"{description}"));
        display::add(&mut display, string::utf8(b"image_url"),   string::utf8(b"{image_url}"));
        display::add(&mut display, string::utf8(b"creator"),     string::utf8(b"{creator}"));
        display::update_version(&mut display);

        transfer::public_transfer(publisher, ctx.sender());
        transfer::public_transfer(display, ctx.sender());
    }

    // ──────────────────────────────────────────────
    // Public entry functions
    // ──────────────────────────────────────────────

    /// Mint a new NFT and transfer it directly to the caller.
    public entry fun mint(
        name: vector<u8>,
        description: vector<u8>,
        image_url: vector<u8>,
        royalty_bps: u16,
        ctx: &mut TxContext,
    ) {
        let creator = ctx.sender();
        let nft = SuiMarketNFT {
            id: object::new(ctx),
            name: string::utf8(name),
            description: string::utf8(description),
            image_url: string::utf8(image_url),
            creator,
            royalty_bps,
        };

        event::emit(NFTMinted {
            nft_id: object::id(&nft),
            name: nft.name,
            creator,
        });

        transfer::public_transfer(nft, creator);
    }

    // ──────────────────────────────────────────────
    // Read-only accessors
    // ──────────────────────────────────────────────

    public fun name(nft: &SuiMarketNFT): &String        { &nft.name }
    public fun description(nft: &SuiMarketNFT): &String  { &nft.description }
    public fun image_url(nft: &SuiMarketNFT): &String    { &nft.image_url }
    public fun creator(nft: &SuiMarketNFT): address      { nft.creator }
    public fun royalty_bps(nft: &SuiMarketNFT): u16      { nft.royalty_bps }
}
