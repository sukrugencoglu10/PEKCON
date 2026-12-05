import { dedupe } from 'flags/next';
import { AB_COOKIE_NAME, AB_HEADER_NAME } from '@/lib/ab-constants';

export { AB_COOKIE_NAME, AB_HEADER_NAME, AB_STICKY_BAR_COOKIE } from '@/lib/ab-constants';

type CookieReader = { get(name: string): { value: string } | undefined };
type HeaderReader = { get(name: string): string | null };

const generateVisitorId = dedupe(async () => crypto.randomUUID());

export async function getOrGenerateVisitorId(
  cookies: CookieReader,
  headers: HeaderReader,
): Promise<string> {
  const fromCookie = cookies.get(AB_COOKIE_NAME)?.value;
  if (fromCookie) return fromCookie;

  const fromHeader = headers.get(AB_HEADER_NAME);
  if (fromHeader) return fromHeader;

  return generateVisitorId();
}
