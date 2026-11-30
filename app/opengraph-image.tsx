import { ImageResponse } from 'next/og';
import { SITE_NAME, SITE_DESCRIPTION } from '@/lib/seo';

export const runtime = 'edge';
export const alt = 'SafeLinkNow — Facebook-Safe Short Links, PDF Converter & Video Downloader';
export const size = {
  width: 1200,
  height: 630,
};
export const contentType = 'image/png';

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          background: 'linear-gradient(135deg, #020617 0%, #0f172a 55%, #1e1b4b 100%)',
          padding: '64px',
          color: '#f8fafc',
          fontFamily: 'system-ui, -apple-system, sans-serif',
        }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '18px',
          }}
        >
          <div
            style={{
              width: '60px',
              height: '60px',
              borderRadius: '16px',
              background: 'linear-gradient(135deg, #6366f1 0%, #9333ea 100%)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '30px',
              fontWeight: 800,
              color: '#ffffff',
            }}
          >
            S
          </div>
          <div style={{ fontSize: '36px', fontWeight: 800, letterSpacing: '-0.02em' }}>
            {SITE_NAME}
          </div>
          <div
            style={{
              marginLeft: 'auto',
              padding: '10px 20px',
              borderRadius: '999px',
              background: 'rgba(16, 185, 129, 0.14)',
              border: '1px solid rgba(16, 185, 129, 0.35)',
              color: '#6ee7b7',
              fontSize: '20px',
              fontWeight: 700,
            }}
          >
            Anti-Bypass Verified Gateway
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', maxWidth: '960px' }}>
          <div style={{ fontSize: '60px', fontWeight: 800, lineHeight: 1.12, letterSpacing: '-0.03em' }}>
            One Permanent Short Link, Protected &amp; Updatable Anytime
          </div>
          <div style={{ fontSize: '26px', color: '#cbd5e1', lineHeight: 1.4 }}>
            {SITE_DESCRIPTION}
          </div>
        </div>

        <div
          style={{
            display: 'flex',
            gap: '24px',
            fontSize: '22px',
            color: '#a5b4fc',
            fontWeight: 600,
          }}
        >
          <span>• Permanent /go URL</span>
          <span>• QR Code &amp; Live Clicks</span>
          <span>• 5s Smart Verification Gate</span>
        </div>
      </div>
    ),
    { ...size }
  );
}

