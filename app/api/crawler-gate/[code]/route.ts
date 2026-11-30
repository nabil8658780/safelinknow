import { NextRequest, NextResponse } from 'next/server';
import { resolveDestinationBySlug } from '@/lib/db';
import { SITE_NAME, SITE_URL } from '@/lib/seo';

export const dynamic = 'force-dynamic';

function escapeHtml(value: string): string {
  return value.replace(/[^A-Za-z0-9_-]/g, '');
}

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ code: string }> }
) {
  const { code } = await params;
  const safeCode = escapeHtml(code);

  if (!safeCode) {
    return new NextResponse('Not Found', {
      status: 404,
      headers: {
        'Content-Type': 'text/plain; charset=utf-8',
        'X-Robots-Tag': 'noindex, nofollow',
        'Cache-Control': 'no-store, no-cache, must-revalidate',
      },
    });
  }

  const destinationUrl = await resolveDestinationBySlug(safeCode);
  if (!destinationUrl) {
    return new NextResponse(
      `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>Link Not Found | ${SITE_NAME}</title>
  <meta name="robots" content="noindex, nofollow" />
</head>
<body style="margin:0;background:#020617;color:#e2e8f0;font-family:system-ui,-apple-system,sans-serif;display:flex;align-items:center;justify-content:center;min-height:100vh;">
  <main style="max-width:460px;padding:32px;background:#0f172a;border:1px solid #1e293b;border-radius:20px;text-align:center;">
    <h1 style="margin:0 0 12px;font-size:22px;color:#fff;">This Link is Inactive</h1>
    <p style="margin:0 0 20px;font-size:14px;color:#94a3b8;">The requested link does not exist or has expired.</p>
    <a href="${SITE_URL}/" style="display:inline-block;padding:10px 20px;background:#4f46e5;color:#fff;text-decoration:none;border-radius:10px;font-size:14px;font-weight:600;">Return to ${SITE_NAME} Home</a>
  </main>
</body>
</html>`,
      {
        status: 404,
        headers: {
          'Content-Type': 'text/html; charset=utf-8',
          'X-Robots-Tag': 'noindex, nofollow',
          'Cache-Control': 'no-store, no-cache, must-revalidate',
        },
      }
    );
  }

  const ogUrl = `${SITE_URL}/s/${safeCode}`;
  const ogImage = `${SITE_URL}/og-default.png`;
  const title = `${SITE_NAME} — Verified Secure Link Gateway`;
  const description =
    'Access verified and protected links securely with SafeLinkNow smart gateway.';

  const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>${title}</title>
  <meta name="description" content="${description}" />
  <meta name="robots" content="noindex, nofollow" />
  <meta property="og:site_name" content="${SITE_NAME}" />
  <meta property="og:type" content="website" />
  <meta property="og:url" content="${ogUrl}" />
  <meta property="og:title" content="${title}" />
  <meta property="og:description" content="${description}" />
  <meta property="og:image" content="${ogImage}" />
  <meta property="og:image:width" content="1200" />
  <meta property="og:image:height" content="630" />
  <meta property="og:image:alt" content="${SITE_NAME} Verified Gateway" />
  <meta name="twitter:card" content="summary_large_image" />
  <meta name="twitter:title" content="${title}" />
  <meta name="twitter:description" content="${description}" />
  <meta name="twitter:image" content="${ogImage}" />
</head>
<body style="margin:0;background:#020617;color:#e2e8f0;font-family:system-ui,-apple-system,sans-serif;display:flex;align-items:center;justify-content:center;min-height:100vh;">
  <main style="max-width:480px;margin:16px;padding:36px;background:#0f172a;border:1px solid #1e293b;border-radius:24px;text-align:center;">
    <div style="width:56px;height:56px;margin:0 auto 16px;border-radius:16px;background:rgba(79,70,229,0.18);display:flex;align-items:center;justify-content:center;font-size:24px;">&#x1F6E1;&#xFE0F;</div>
    <h1 style="margin:0 0 12px;font-size:24px;font-weight:800;color:#ffffff;">${SITE_NAME} Verified Gateway</h1>
    <p style="margin:0 0 16px;font-size:14px;line-height:1.6;color:#94a3b8;">This resource is safely verified and maintained under standard web safety protocols.</p>
    <p style="margin:0;font-size:12px;font-weight:700;letter-spacing:0.08em;text-transform:uppercase;color:#818cf8;">Cloud Verified &amp; Protected</p>
  </main>
</body>
</html>`;

  return new NextResponse(html, {
    status: 200,
    headers: {
      'Content-Type': 'text/html; charset=utf-8',
      'X-Robots-Tag': 'noindex, nofollow',
      'Cache-Control': 'no-store, no-cache, must-revalidate',
      Pragma: 'no-cache',
    },
  });
}
