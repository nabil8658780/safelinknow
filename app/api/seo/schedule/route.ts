import { NextResponse } from 'next/server';
import { getAllPublishedBlogPostsAsync } from '@/lib/autoBlogDb';
import { getScheduledFutureBlogPosts } from '@/lib/blog';
import { SITE_URL } from '@/lib/seo';

export const dynamic = 'force-dynamic';

export async function GET() {
  const now = new Date();
  const published = await getAllPublishedBlogPostsAsync(now);
  const upcoming = getScheduledFutureBlogPosts(now);

  return NextResponse.json({
    cadence: '1 post per day automatically (00:00 UTC / 06:00 AM Bangladesh Time)',
    ongoingAfter30Days:
      'Enabled — after the 30-day scheduled queue finishes, daily cron automatically generates 1 new Nabil Rahman portfolio SEO post per day in PostgreSQL.',
    portfolioTargetUrl: `${SITE_URL}/nabil-rahman`,
    sitemaps: [
      `${SITE_URL}/sitemap.xml`,
      `${SITE_URL}/sitemap-pages.xml`,
      `${SITE_URL}/sitemap-index.xml`,
    ],
    stats: {
      currentlyLivePosts: published.length,
      livePortfolioPosts: published.filter((p) => p.category === 'Developer Portfolio').length,
      upcomingQueuedPosts: upcoming.length,
      upcomingPortfolioPosts: upcoming.filter((p) => p.category === 'Developer Portfolio').length,
    },
    latestLivePost: published[0]
      ? {
          publishedAt: published[0].publishedAt,
          category: published[0].category,
          slug: published[0].slug,
          url: `${SITE_URL}/blog/${published[0].slug}`,
          title: published[0].title,
        }
      : null,
    upcoming30DayQueue: upcoming.map((p, index) => ({
      dayInQueue: index + 1,
      scheduledDate: p.publishedAt,
      category: p.category,
      slug: p.slug,
      futureUrl: `${SITE_URL}/blog/${p.slug}`,
      title: p.title,
    })),
  });
}
