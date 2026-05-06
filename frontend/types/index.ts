export interface NFTMetadata {
  name:        string;
  description: string;
  image_url:   string;
  creator:     string;
  royalty_bps: number;
}

export interface NFTObject {
  objectId:  string;
  digest:    string;
  metadata:  NFTMetadata;
}

export interface MarketListing {
  objectId:    string;
  kioskId:     string;
  seller:      string;
  price:       bigint;   // MIST
  metadata:    NFTMetadata;
}
