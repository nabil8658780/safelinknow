import { NextResponse } from 'next/server';
import { getAllPublishedBlogPostsAsync } from '@/lib/autoBlogDb';
import { BLOG_POSTS, getScheduledFutureBlogPosts } from '@/lib/blog';
import { SITE_URL } from '@/lib/seo';

export const dynamic = 'force-dynamic';

export async function GET() {
  const now = new Date();
  const published = await getAllPublishedBlogPostsAsync(now);
  const upcoming = getScheduledFutureBlogPosts(now);
  const lastQueuedPost = upcoming[upcoming.length - 1] || null;

  return NextResponse.json({
    cadence: '1 post per day automatically (00:00 UTC / 06:00 AM Bangladesh Time)',
    ongoingAfterSchedule:
      'Enabled — after the 5-month static schedule finishes, daily cron automatically generates 1 new Nabil Rahman portfolio SEO post per day in PostgreSQL.',
    portfolioTargetUrl: `${SITE_URL}/nabil-rahman`,
    sitemaps: [
      `${SITE_URL}/sitemap.xml`,
      `${SITE_URL}/sitemap-pages.xml`,
      `${SITE_URL}/sitemap-images.xml`,
      `${SITE_URL}/sitemap-index.xml`,
    ],
    stats: {
      totalStaticPostsPrepared: BLOG_POSTS.length,
      currentlyLivePosts: published.length,
      livePortfolioPosts: published.filter((p) => p.category === 'Developer Portfolio').length,
      upcomingQueuedPosts: upcoming.length,
      upcomingPortfolioPosts: upcoming.filter((p) => p.category === 'Developer Portfolio').length,
      scheduleCoverageEndDate: lastQueuedPost?.publishedAt ?? null,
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
    upcomingQueuePreview: upcoming.slice(0, 15).map((p, index) => ({
      dayInQueue: index + 1,
      scheduledDate: p.publishedAt,
      category: p.category,
      slug: p.slug,
      futureUrl: `${SITE_URL}/blog/${p.slug}`,
      title: p.title,
    })),
  });
}
