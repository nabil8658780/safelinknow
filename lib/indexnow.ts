import { getAllPublishedBlogPostsAsync } from '@/lib/autoBlogDb';
import { getScheduledFutureBlogPosts } from '@/lib/blog';
import { SITE_URL } from '@/lib/seo';
import { getAllPublicSeoUrlsAsync } from '@/lib/sitemap';

export const INDEXNOW_KEY = '7f9c4e2a81b64d3e95a0c1f8e72b64d1';

export async function pingIndexNowSearchEngines(now: Date = new Date()) {
  const host = new URL(SITE_URL).hostname;
  const urlList = await getAllPublicSeoUrlsAsync(now);
  const publishedPosts = await getAllPublishedBlogPostsAsync(now);
  const upcomingPosts = getScheduledFutureBlogPosts(now);

  const payload = {
    host,
    key: INDEXNOW_KEY,
    keyLocation: `${SITE_URL}/${INDEXNOW_KEY}.txt`,
    urlList,
  };

  const endpoints = ['https://api.indexnow.org/indexnow', 'https://www.bing.com/indexnow'];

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
    publishedBlogCount: publishedPosts.length,
    portfolioPublishedCount: publishedPosts.filter((p) => p.category === 'Developer Portfolio')
      .length,
    latestPublishedSlug: publishedPosts[0]?.slug ?? null,
    latestPublishedDate: publishedPosts[0]?.publishedAt ?? null,
    upcomingScheduledCount: upcomingPosts.length,
    upcomingScheduledPosts: upcomingPosts.map((p) => ({
      slug: p.slug,
      category: p.category,
      publishedAt: p.publishedAt,
      title: p.title,
    })),
    keyLocation: payload.keyLocation,
    results,
  };
}
