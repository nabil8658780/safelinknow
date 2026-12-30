import { isUrlBlocked } from './db';
import { checkGoogleSafeBrowsing, validateDestinationUrl } from './security';

/** Every check a destination must pass, both when a link is created and when it is edited. */
export async function checkDestination(
  rawUrl: string
): Promise<{ url: string; error?: undefined } | { url?: undefined; error: string }> {
  const validation = validateDestinationUrl(rawUrl);
  if (!validation.valid || !validation.normalizedUrl) {
    return { error: validation.error || 'Invalid destination URL.' };
  }
  const url = validation.normalizedUrl;

  if (await isUrlBlocked(url)) {
    return { error: 'This destination is not allowed on SafeLinkNow.' };
  }

  const safeBrowsing = await checkGoogleSafeBrowsing(url);
  if (!safeBrowsing.safe) {
    return {
      error:
        safeBrowsing.error ||
        'Unsafe URL detected by Google Safe Browsing (Malware or Deceptive Site).',
    };
  }

  return { url };
}

export function getClientIp(headers: Headers): string {
  return (
    headers.get('x-forwarded-for')?.split(',')[0]?.trim() || headers.get('x-real-ip') || '127.0.0.1'
  );
}
