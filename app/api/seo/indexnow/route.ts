import { NextResponse } from 'next/server';
import { BLOG_POSTS } from '@/lib/blog';
import { VIDEO_PLATFORM_PAGES } from '@/lib/videoSeoPages';
import { CLIPPER_SEO_PAGES } from '@/lib/clipperSeoPages';
import { SITE_URL } from '@/lib/seo';

const INDEXNOW_KEY = '7f9c4e2a81b64d3e95a0c1f8e72b64d1';

function getAllPublicSeoUrls(): string[] {
  const coreUrls = [
    SITE_URL,
    `${SITE_URL}/pdf-converter`,
    `${SITE_URL}/pdf-converter/compress`,
    `${SITE_URL}/pdf-converter/merge`,
    `${SITE_URL}/pdf-converter/split`,
    `${SITE_URL}/pdf-converter/jpg-to-pdf`,
    `${SITE_URL}/pdf-converter/pdf-to-jpg`,
    `${SITE_URL}/pdf-converter/protect`,
    `${SITE_URL}/pdf-converter/unlock`,
    `${SITE_URL}/video-downloader`,
    ...VIDEO_PLATFORM_PAGES.map((vp) => `${SITE_URL}/video-downloader/${vp.slug}`),
    `${SITE_URL}/blog`,
    ...BLOG_POSTS.map((p) => `${SITE_URL}/blog/${p.slug}`),
    `${SITE_URL}/video-clipper`,
    ...CLIPPER_SEO_PAGES.map((cp) => `${SITE_URL}/video-clipper/${cp.slug}`),
    `${SITE_URL}/nabil-rahman`,
    `${SITE_URL}/about`,
    `${SITE_URL}/contact`,
    `${SITE_URL}/privacy`,
    `${SITE_URL}/terms`,
  ];
  return coreUrls;
}

async function pingSearchEngines() {
  const host = new URL(SITE_URL).hostname;
  const urlList = getAllPublicSeoUrls();
  const payload = {
    host,
    key: INDEXNOW_KEY,
    keyLocation: `${SITE_URL}/${INDEXNOW_KEY}.txt`,
    urlList,
  };

  const endpoints = [
    'https://api.indexnow.org/indexnow',
    'https://www.bing.com/indexnow',
  ];

  const results = await Promise.all(
    endpoints.map(async (endpoint) => {
      try {
        const res = await fetch(endpoint, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json; charset=utf-8' },
          body: JSON.stringify(payload),
        });
        return { endpoint, status: res.status, ok: res.status >= 200 && res.status < 300 };
      } catch (err) {
        return { endpoint, status: 0, ok: false, error: String(err) };
      }
    })
  );

  return {
    submittedCount: urlList.length,
    keyLocation: payload.keyLocation,
    results,
  };
}

export async function GET() {
  const summary = await pingSearchEngines();
  return NextResponse.json(summary, { status: 200 });
}

export async function POST() {
  const summary = await pingSearchEngines();
  return NextResponse.json(summary, { status: 200 });
}
