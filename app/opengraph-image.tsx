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
          background: 'linear-gradient(135deg, #020617 0%, #0f172a 55%, #0c2a33 100%)',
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
          <svg width="64" height="64" viewBox="0 0 64 64" fill="none">
            <defs>
              <linearGradient id="og-bg" x1="6" y1="4" x2="60" y2="62" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor="#0EA5E9" />
                <stop offset="55%" stopColor="#14B8A6" />
                <stop offset="100%" stopColor="#10B981" />
              </linearGradient>
            </defs>
            <rect width="64" height="64" rx="16" fill="url(#og-bg)" />
            <g transform="rotate(-45 32 32)" stroke="#FFFFFF" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round">
              <rect x="9" y="24.5" width="27" height="15" rx="7.5" />
              <rect x="28" y="24.5" width="27" height="15" rx="7.5" />
            </g>
            <circle cx="50" cy="14" r="6.5" fill="#FFFFFF" />
            <path d="M46.8 14.2L49 16.4L53.2 11.8" stroke="#10B981" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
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

