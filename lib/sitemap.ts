import { getAllPublishedBlogPostsAsync } from '@/lib/autoBlogDb';
import { CLIPPER_SEO_PAGES } from '@/lib/clipperSeoPages';
import { SITE_URL } from '@/lib/seo';
import { VIDEO_PLATFORM_PAGES } from '@/lib/videoSeoPages';

export interface SitemapImageEntry {
  loc: string;
  title: string;
  caption: string;
}

export interface SitemapUrlEntry {
  loc: string;
  lastmod: string;
  images?: SitemapImageEntry[];
}

function escapeXml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

const PORTFOLIO_IMAGES: SitemapImageEntry[] = [
  {
    loc: `${SITE_URL}/nabil-rahman/images/nabil-rahman-developer-dhaka.jpg`,
    title: 'Nabil Rahman — Web and Mobile App Developer in Barishal & Dhaka, Bangladesh',
    caption:
      'Official portrait photo of Nabil Rahman, Web and Mobile App Developer from Barishal Sadar, Bangladesh.',
  },
  {
    loc: `${SITE_URL}/nabil-rahman/images/nabil-rahman-web-app-developer.png`,
    title: 'Nabil Rahman — Web App and Mobile Developer',
    caption: 'Nabil Rahman portrait photo, Web and Mobile App Developer from Bangladesh.',
  },
  {
    loc: `${SITE_URL}/nabil-rahman/images/nabil-rahman-bangladesh-portrait.png`,
    title: 'Nabil Rahman — Barishal & Dhaka, Bangladesh',
    caption: 'Nabil Rahman rooftop portrait in Bangladesh — Founder of SafeLinkNow.',
  },
  {
    loc: `${SITE_URL}/nabil-rahman/images/nabil-rahman-dhaka-bangladesh.jpg`,
    title: 'Nabil Rahman — Bangladesh Outdoor Portrait',
    caption: 'Nabil Rahman outdoor lifestyle photo in Bangladesh.',
  },
];

export async function getSitemapEntriesAsync(now: Date = new Date()): Promise<{
  entries: SitemapUrlEntry[];
  latestLastMod: string;
}> {
  const publishedPosts = await getAllPublishedBlogPostsAsync(now);
  const latestBlogDate =
    publishedPosts.length > 0
      ? publishedPosts.reduce(
          (max, post) => (post.updatedAt > max ? post.updatedAt : max),
          publishedPosts[0].updatedAt
        )
      : '2026-11-29';

  const entries: SitemapUrlEntry[] = [
    { loc: SITE_URL, lastmod: latestBlogDate },
    { loc: `${SITE_URL}/pdf-converter`, lastmod: '2026-11-29' },
    { loc: `${SITE_URL}/pdf-converter/compress`, lastmod: '2026-11-29' },
    { loc: `${SITE_URL}/pdf-converter/merge`, lastmod: '2026-11-29' },
    { loc: `${SITE_URL}/pdf-converter/split`, lastmod: '2026-11-29' },
    { loc: `${SITE_URL}/pdf-converter/jpg-to-pdf`, lastmod: '2026-11-29' },
    { loc: `${SITE_URL}/pdf-converter/pdf-to-jpg`, lastmod: '2026-11-29' },
    { loc: `${SITE_URL}/pdf-converter/protect`, lastmod: '2026-11-29' },
    { loc: `${SITE_URL}/pdf-converter/unlock`, lastmod: '2026-11-29' },
    { loc: `${SITE_URL}/video-downloader`, lastmod: '2026-11-29' },
    ...VIDEO_PLATFORM_PAGES.map((vp) => ({
      loc: `${SITE_URL}/video-downloader/${vp.slug}`,
      lastmod: '2026-11-29',
    })),
    { loc: `${SITE_URL}/blog`, lastmod: latestBlogDate },
    ...publishedPosts.map((post) => ({
      loc: `${SITE_URL}/blog/${post.slug}`,
      lastmod: post.updatedAt,
      ...(post.featuredImage
        ? {
            images: [
              {
                loc: post.featuredImage.url.startsWith('http')
                  ? post.featuredImage.url
                  : `${SITE_URL}${post.featuredImage.url}`,
                title: post.featuredImage.alt,
                caption: post.featuredImage.caption || post.description,
              },
            ],
          }
        : {}),
    })),
    { loc: `${SITE_URL}/video-clipper`, lastmod: '2026-11-30' },
    ...CLIPPER_SEO_PAGES.map((cp) => ({
      loc: `${SITE_URL}/video-clipper/${cp.slug}`,
      lastmod: '2026-11-30',
    })),
    {
      loc: `${SITE_URL}/nabil-rahman`,
      lastmod: latestBlogDate > '2027-01-01' ? latestBlogDate : '2027-01-01',
      images: [PORTFOLIO_IMAGES[0]],
    },
    {
      loc: `${SITE_URL}/nabil-rahman/photos.html`,
      lastmod: '2026-12-17',
      images: PORTFOLIO_IMAGES,
    },
    { loc: `${SITE_URL}/about`, lastmod: '2026-11-29' },
    { loc: `${SITE_URL}/contact`, lastmod: '2026-11-29' },
    { loc: `${SITE_URL}/privacy`, lastmod: '2026-11-29' },
    { loc: `${SITE_URL}/terms`, lastmod: '2026-11-29' },
  ];

  const latestLastMod = entries.reduce(
    (max, item) => (item.lastmod > max ? item.lastmod : max),
    '2026-11-29'
  );

  return { entries, latestLastMod };
}

export async function getAllPublicSeoUrlsAsync(now: Date = new Date()): Promise<string[]> {
  const { entries } = await getSitemapEntriesAsync(now);
  return entries.map((entry) => entry.loc);
}

export async function buildPagesSitemapXmlAsync(now: Date = new Date()): Promise<string> {
  const { entries } = await getSitemapEntriesAsync(now);

  const urlBlocks = entries
    .map((entry) => {
      const imageBlocks =
        entry.images && entry.images.length > 0
          ? '\n' +
            entry.images
              .map(
                (img) => `    <image:image>
      <image:loc>${escapeXml(img.loc)}</image:loc>
      <image:title>${escapeXml(img.title)}</image:title>
      <image:caption>${escapeXml(img.caption)}</image:caption>
    </image:image>`
              )
              .join('\n')
          : '';

      return `  <url>
    <loc>${escapeXml(entry.loc)}</loc>
    <lastmod>${escapeXml(entry.lastmod)}</lastmod>${imageBlocks}
  </url>`;
    })
    .join('\n');

  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"
        xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">
${urlBlocks}
</urlset>`;
}

export async function buildImagesSitemapXmlAsync(now: Date = new Date()): Promise<string> {
  const { entries } = await getSitemapEntriesAsync(now);
  const imageEntries = entries.filter((e) => e.images && e.images.length > 0);

  const urlBlocks = imageEntries
    .map((entry) => {
      const imageBlocks = entry
        .images!.map(
          (img) => `    <image:image>
      <image:loc>${escapeXml(img.loc)}</image:loc>
      <image:title>${escapeXml(img.title)}</image:title>
      <image:caption>${escapeXml(img.caption)}</image:caption>
      <image:license>${escapeXml(`${SITE_URL}/nabil-rahman/photos.html`)}</image:license>
    </image:image>`
        )
        .join('\n');

      return `  <url>
    <loc>${escapeXml(entry.loc)}</loc>
    <lastmod>${escapeXml(entry.lastmod)}</lastmod>
${imageBlocks}
  </url>`;
    })
    .join('\n');

  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"
        xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">
${urlBlocks}
</urlset>`;
}

export async function buildSitemapIndexXmlAsync(now: Date = new Date()): Promise<string> {
  const { latestLastMod } = await getSitemapEntriesAsync(now);

  return `<?xml version="1.0" encoding="UTF-8"?>
<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <sitemap>
    <loc>${escapeXml(`${SITE_URL}/sitemap-pages.xml`)}</loc>
    <lastmod>${escapeXml(latestLastMod)}</lastmod>
  </sitemap>
  <sitemap>
    <loc>${escapeXml(`${SITE_URL}/sitemap-images.xml`)}</loc>
    <lastmod>${escapeXml(latestLastMod)}</lastmod>
  </sitemap>
</sitemapindex>`;
}
