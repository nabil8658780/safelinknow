/**
 * share.google links. Google creates the code when someone shares a page from the Google app;
 * there is no documented API for it, so the owner pastes the link in.
 */

/** Returns the link in its long form, or null when it is not a share.google link. */
export function normalizeGoogleLink(input: string): string | null {
  let url: URL;
  try {
    const text = input.trim();
    url = new URL(/^https?:\/\//i.test(text) ? text : `https://${text}`);
  } catch {
    return null;
  }

  let code: string | null = null;
  if (url.hostname === 'share.google') code = url.pathname.slice(1);
  else if (/^(www\.)?google\.com$/.test(url.hostname) && url.pathname === '/share.google') {
    code = url.searchParams.get('q');
  }
  return code && /^[\w-]{6,64}$/.test(code)
    ? `https://www.google.com/share.google?q=${code}`
    : null;
}
