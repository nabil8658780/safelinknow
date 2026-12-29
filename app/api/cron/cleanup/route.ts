import { NextRequest, NextResponse } from 'next/server';
import { revalidatePath } from 'next/cache';
import {
  ensureDailyAutoPostForToday,
  getAllPublishedBlogPostsAsync,
} from '@/lib/autoBlogDb';
import { softDeleteZeroClickLinks } from '@/lib/db';
import { pingIndexNowSearchEngines } from '@/lib/indexnow';

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  try {
    const authHeader = req.headers.get('authorization');
    const cronSecret = process.env.CRON_SECRET;

    // If CRON_SECRET is configured, enforce Bearer authorization
    if (cronSecret && authHeader !== `Bearer ${cronSecret}`) {
      return NextResponse.json({ error: 'Unauthorized cron request.' }, { status: 401 });
    }

    let deletedCount = 0;
    let cleanupError: string | null = null;
    try {
      deletedCount = await softDeleteZeroClickLinks();
    } catch (dbErr: any) {
      console.error('Cron link cleanup error:', dbErr);
      cleanupError = dbErr?.message || 'Cleanup failed';
    }

    // Ensure 1 daily post is unlocked (Days 1-30 static schedule) or auto-generated in DB (Day 31+)
    const autoPostResult = await ensureDailyAutoPostForToday();

    // Revalidate homepage, blog index, dynamic sitemaps, and latest unlocked daily blog post
    const publishedPosts = await getAllPublishedBlogPostsAsync();
    const latestPost = publishedPosts[0];

    revalidatePath('/');
    revalidatePath('/blog');
    revalidatePath('/sitemap.xml');
    revalidatePath('/sitemap-pages.xml');
    revalidatePath('/sitemap-images.xml');
    revalidatePath('/sitemap-index.xml');
    if (latestPost) {
      revalidatePath(`/blog/${latestPost.slug}`);
    }
    if (autoPostResult.slug) {
      revalidatePath(`/blog/${autoPostResult.slug}`);
    }

    const seoSync = await pingIndexNowSearchEngines();

    return NextResponse.json({
      success: cleanupError === null,
      deletedCount,
      cleanupError,
      dailyAutoPost: autoPostResult,
      seoPublish: {
        publishedBlogCount: seoSync.publishedBlogCount,
        portfolioPublishedCount: seoSync.portfolioPublishedCount,
        latestPublishedSlug: seoSync.latestPublishedSlug,
        latestPublishedDate: seoSync.latestPublishedDate,
        upcomingRemaining: seoSync.upcomingScheduledCount,
        submittedUrls: seoSync.submittedCount,
        indexNowResults: seoSync.results,
      },
      message: 'Daily maintenance, 1-per-day auto blog publish & sitemap/IndexNow sync completed.',
      timestamp: new Date().toISOString(),
    });
  } catch (err: any) {
    console.error('Cron execution error:', err);
    return NextResponse.json(
      { error: 'Failed to run daily cron task.' },
      { status: 500 }
    );
  }
}
