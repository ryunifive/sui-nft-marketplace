import { SuiClient } from '@mysten/sui/client';
import { SUI_RPC_URL } from './constants';

// Single client instance shared across the app
export const suiClient = new SuiClient({ url: SUI_RPC_URL });
