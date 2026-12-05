import { dedupe } from 'flags/next';

export const AB_COOKIE_NAME = 'ab_uid';
export const AB_HEADER_NAME = 'x-ab-uid';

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
