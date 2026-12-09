import { createFlagsDiscoveryEndpoint, getProviderData } from 'flags/next';
import { salesPriceBoxTest, stickyBarTest } from '../../../../flags';

// Flag tanımları yerelden okunur (Vercel Flags API'sine istek atılmaz).
export const GET = createFlagsDiscoveryEndpoint(async () => {
  return getProviderData({ salesPriceBoxTest, stickyBarTest });
});
