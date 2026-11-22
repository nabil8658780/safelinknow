import { NextRequest, NextResponse } from 'next/server';

const SOCIAL_CRAWLER_REGEX =
  /facebookexternalhit|Facebot|facebookcatalog|Twitterbot|TelegramBot|Googlebot/i;

export function middleware(req: NextRequest) {
  const ua = req.headers.get('user-agent') || '';
  const { pathname } = req.nextUrl;

  if (pathname.startsWith('/s/') && SOCIAL_CRAWLER_REGEX.test(ua)) {
    const code = pathname.slice('/s/'.length).split('/')[0];
    if (code) {
      const rewriteUrl = req.nextUrl.clone();
      rewriteUrl.pathname = `/api/crawler-gate/${encodeURIComponent(code)}`;
      return NextResponse.rewrite(rewriteUrl);
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/s/:code*'],
};
