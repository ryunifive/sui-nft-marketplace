const JWT = process.env.NEXT_PUBLIC_PINATA_JWT ?? '';

interface PinataResponse {
  IpfsHash: string;
  PinSize: number;
  Timestamp: string;
}

/**
 * Upload a File or Blob to Pinata IPFS.
 * Returns the IPFS CID.
 */
export async function uploadFileToPinata(file: File): Promise<string> {
  const formData = new FormData();
  formData.append('file', file);
  formData.append(
    'pinataMetadata',
    JSON.stringify({ name: file.name }),
  );
  formData.append('pinataOptions', JSON.stringify({ cidVersion: 1 }));

  const res = await fetch('https://api.pinata.cloud/pinning/pinFileToIPFS', {
    method: 'POST',
    headers: { Authorization: `Bearer ${JWT}` },
    body: formData,
  });

  if (!res.ok) {
    const text = await res.text();
    throw new Error(`Pinata upload failed: ${text}`);
  }

  const data: PinataResponse = await res.json();
  return data.IpfsHash;
}

/**
 * Upload a JSON metadata object to Pinata.
 * Returns the IPFS CID.
 */
export async function uploadJsonToPinata(
  metadata: Record<string, unknown>,
  name: string,
): Promise<string> {
  const res = await fetch('https://api.pinata.cloud/pinning/pinJSONToIPFS', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${JWT}`,
    },
    body: JSON.stringify({
      pinataContent: metadata,
      pinataMetadata: { name },
      pinataOptions: { cidVersion: 1 },
    }),
  });

  if (!res.ok) {
    const text = await res.text();
    throw new Error(`Pinata JSON upload failed: ${text}`);
  }

  const data: PinataResponse = await res.json();
  return data.IpfsHash;
}

export function cidToUrl(cid: string): string {
  return `https://gateway.pinata.cloud/ipfs/${cid}`;
}
