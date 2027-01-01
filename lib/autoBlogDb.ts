import { GoogleGenAI } from '@google/genai';
import { neon } from '@neondatabase/serverless';
import { z } from 'zod';
import {
  BLOG_POSTS,
  BlogPost,
  getBlogPostBySlug,
  getPublishedBlogPosts,
  isBlogPostPublished,
} from './blog';
import { getConfiguredGeminiApiKey } from './supportAi';

const GeneratedBlogPostSchema = z.object({
  slug: z.string().min(8).max(110),
  title: z.string().min(20).max(160),
  metaTitle: z.string().min(20).max(120),
  description: z.string().min(50).max(260),
  category: z.enum([
    'Developer Portfolio',
    'Link Security',
    'PDF Guides',
    'Creator Growth',
    'Video & AI Tools',
  ]),
  readTime: z.string().default('5 min read'),
  keywords: z.array(z.string()).min(4).max(10),
  ctaLabel: z.string().min(8).max(70),
  ctaHref: z.string().min(1).max(120),
  howToTitle: z.string().min(15).max(140),
  steps: z
    .array(
      z.object({
        title: z.string().min(6),
        description: z.string().min(15),
      })
    )
    .length(3),
  sections: z
    .array(
      z.object({
        heading: z.string().min(10),
        paragraphs: z.array(z.string().min(30)).min(1).max(3),
        bullets: z.array(z.string().min(10)).optional(),
      })
    )
    .min(1)
    .max(3),
  faqs: z
    .array(
      z.object({
        question: z.string().min(10),
        answer: z.string().min(20),
      })
    )
    .min(2)
    .max(4),
});

function getNeonClient() {
  const connString =
    process.env.DATABASE_URL ||
    process.env.POSTGRES_URL ||
    process.env.POSTGRES_PRISMA_URL;
  if (!connString) return null;
  return neon(connString);
}

let _autoBlogTableReady = false;
async function ensureAutoBlogTable(sql: any) {
  if (_autoBlogTableReady) return;
  await sql`
    CREATE TABLE IF NOT EXISTS auto_blog_posts (
      slug TEXT PRIMARY KEY,
      published_at TEXT NOT NULL UNIQUE,
      post_json JSONB NOT NULL,
      created_at TIMESTAMPTZ DEFAULT NOW()
    );
  `;
  _autoBlogTableReady = true;
}

const PORTFOLIO_PORTRAITS = [
  {
    url: '/nabil-rahman/images/nabil-rahman-developer-dhaka.jpg',
    alt: 'Nabil Rahman — App & Web Developer in Barishal, Bangladesh',
    caption:
      'Nabil Rahman, Founder & Lead Full-Stack Web & Mobile App Developer (Barishal Sadar, Bangladesh).',
  },
  {
    url: '/nabil-rahman/images/nabil-rahman-web-app-developer.png',
    alt: 'Nabil Rahman — Full-Stack React, Next.js & Flutter Developer',
    caption: 'Custom web platforms, mobile apps, and automation software engineered by Nabil Rahman.',
  },
  {
    url: '/nabil-rahman/images/nabil-rahman-bangladesh-portrait.png',
    alt: 'Nabil Rahman — Software, n8n Automation & SEO Specialist in Bangladesh',
    caption: '7+ years of software engineering and 10+ live commercial platforms by Nabil Rahman.',
  },
  {
    url: '/nabil-rahman/images/nabil-rahman-dhaka-bangladesh.jpg',
    alt: 'Nabil Rahman — App & Web Developer Serving Barishal, Dhaka & Global Clients',
    caption: 'Direct consultation and full-stack software delivery with Nabil Rahman (+880 1634-102999).',
  },
];

const EVERGREEN_PORTFOLIO_TOPICS = [
  {
    industry: 'Diagnostic Center & Clinic Appointment Portal',
    focusKeyword: 'medical clinic website and app developer bangladesh',
    ctaHref: '/nabil-rahman#services',
  },
  {
    industry: 'Coaching Center & EdTech Online Exam App',
    focusKeyword: 'edtech lms and coaching app developer bangladesh',
    ctaHref: '/nabil-rahman#services',
  },
  {
    industry: 'Real Estate & Land Developer Booking Website',
    focusKeyword: 'real estate website developer dhaka barishal',
    ctaHref: '/nabil-rahman#projects',
  },
  {
    industry: 'Fashion & Boutique Brand Direct E-Commerce Storefront',
    focusKeyword: 'fashion ecommerce website developer bangladesh',
    ctaHref: '/nabil-rahman#services',
  },
  {
    industry: 'WhatsApp Lead Capture & n8n Auto-Followup for Agencies',
    focusKeyword: 'n8n whatsapp lead automation developer bangladesh',
    ctaHref: '/nabil-rahman#services',
  },
  {
    industry: 'Pharmacy & Medicine Home Delivery Mobile App in Flutter',
    focusKeyword: 'pharmacy delivery flutter app developer bangladesh',
    ctaHref: '/nabil-rahman#services',
  },
  {
    industry: 'Travel Agency & Umrah/Visa Package Booking Platform',
    focusKeyword: 'travel agency booking website developer bangladesh',
    ctaHref: '/nabil-rahman#contact',
  },
  {
    industry: 'Local Map Pack & Google Business SEO for Bangladeshi SMEs',
    focusKeyword: 'local google map seo expert barishal dhaka',
    ctaHref: '/nabil-rahman#services',
  },
  {
    industry: 'Wholesale & Distributor Inventory + Billing Web Software',
    focusKeyword: 'inventory and billing software developer bangladesh',
    ctaHref: '/nabil-rahman#services',
  },
  {
    industry: 'Salon, Spa & Service Appointment Booking App',
    focusKeyword: 'service booking mobile app developer bangladesh',
    ctaHref: '/nabil-rahman#contact',
  },
];

function slugify(input: string): string {
  return input
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 95);
}

function buildDeterministicPortfolioPost(dateStr: string, dayOffset: number): BlogPost {
  const topic = EVERGREEN_PORTFOLIO_TOPICS[dayOffset % EVERGREEN_PORTFOLIO_TOPICS.length];
  const portrait = PORTFOLIO_PORTRAITS[dayOffset % PORTFOLIO_PORTRAITS.length];
  const slug = slugify(`${topic.industry}-by-nabil-rahman-${dateStr}`);

  return {
    slug,
    title: `${topic.industry} Development in Bangladesh — Architecture Guide by Nabil Rahman`,
    metaTitle: `${topic.industry} Developer in Bangladesh | Nabil Rahman`,
    description: `How Nabil Rahman designs and builds fast, mobile-first ${topic.industry.toLowerCase()} systems with React, Next.js, Flutter, n8n automation, and Local SEO in Bangladesh.`,
    category: 'Developer Portfolio',
    publishedAt: dateStr,
    updatedAt: dateStr,
    readTime: '5 min read',
    keywords: [
      topic.focusKeyword,
      'Nabil Rahman',
      'Nabil Rahman App and Web Developer',
      'Nabil Rahman Barishal',
      'custom web and mobile app developer bangladesh',
    ],
    ctaLabel: 'Consult Nabil Rahman for Your Project',
    ctaHref: topic.ctaHref,
    howToTitle: `How Nabil Rahman Delivers a High-ROI ${topic.industry}`,
    featuredImage: portrait,
    steps: [
      {
        title: 'Scope customer journey & mobile workflow with Nabil Rahman',
        description:
          'Message Nabil Rahman (+880 1634-102999) or visit safelinknow.xyz/nabil-rahman to define essential user screens, admin roles, and launch milestones.',
      },
      {
        title: 'Engineer fast web, mobile & n8n automation modules',
        description:
          'Build on Next.js, TypeScript, Flutter, and PostgreSQL/Firebase with instant WhatsApp notifications and secure cloud hosting.',
      },
      {
        title: 'Launch with Technical SEO & measurable conversion tracking',
        description:
          'Deploy with 95+ Lighthouse performance, structured Schema.org data, and optional Facebook/Google Ads growth campaigns.',
      },
    ],
    sections: [
      {
        heading: `Why Modern ${topic.industry} Systems Drive Faster Customer Trust`,
        paragraphs: [
          `Customers across Dhaka, Barishal, and all of Bangladesh interact with businesses primarily on smartphones. Relying solely on manual inbox replies slows down bookings and leaks leads to faster competitors.`,
          `With 7+ years of full-stack experience and 10+ live platforms (including SafeLinkNow, ToLetMap BD, Din A Doa on Google Play, and Oxygen Sheba), Nabil Rahman and his core engineering team build tailored ${topic.industry.toLowerCase()} solutions engineered for speed, reliability, and Google search visibility.`,
        ],
        bullets: [
          'Mobile-responsive Bengali & English UX tested on real Android and iOS devices.',
          'Automated n8n WhatsApp/CRM alerts so your staff never misses an inquiry.',
          'Direct technical leadership from Nabil Rahman (Choumatha, Barishal Sadar & Dhaka).',
        ],
      },
    ],
    faqs: [
      {
        question: `How can I hire Nabil Rahman to build a ${topic.industry.toLowerCase()}?`,
        answer:
          'Visit https://safelinknow.xyz/nabil-rahman, call or WhatsApp +880 1634-102999, or email nabil780295@gmail.com for a direct consultation and milestone quote.',
      },
      {
        question: 'Can the web platform also expand into an Android & iOS mobile app?',
        answer:
          'Yes. Nabil Rahman architects unified cloud APIs so your web dashboard and Flutter Android/iOS mobile app share the exact same live database.',
      },
    ],
  };
}

async function generatePortfolioPostWithGemini(
  dateStr: string,
  dayOffset: number,
  existingSlugs: Set<string>
): Promise<BlogPost | null> {
  const apiKey = await getConfiguredGeminiApiKey();
  if (!apiKey) return null;

  const topic = EVERGREEN_PORTFOLIO_TOPICS[dayOffset % EVERGREEN_PORTFOLIO_TOPICS.length];
  const portrait = PORTFOLIO_PORTRAITS[dayOffset % PORTFOLIO_PORTRAITS.length];

  const systemInstruction = `You are an expert Technical SEO writer authoring an authoritative blog article for SafeLinkNow (https://safelinknow.xyz) spotlighting its founder Nabil Rahman (https://safelinknow.xyz/nabil-rahman).
Verified Facts about Nabil Rahman (NEVER invent unverified claims):
- Name: Nabil Rahman, App & Web Developer (7+ years experience, 10+ live projects)
- Location: New Circular Road, Heart Foundation, Choumatha, Barishal Sadar, Barishal, Bangladesh
- Contact: WhatsApp/Phone +880 1634-102999, Email nabil780295@gmail.com, Portfolio /nabil-rahman, Instagram @nabil_rahman4, YouTube @Nabil_Rahman4
- Skills: React, Next.js, TypeScript, Node.js, Python, Flutter, Kotlin, Swift, Firebase, PostgreSQL, Custom Software, n8n Automation, Technical & Local SEO, Facebook/Google/TikTok/X Ads
- Live Projects: SafeLinkNow, ToLetMap BD (toletmapbd.com), Din A Doa (Android app on Google Play), Oxygen Sheba (oxygensheba.com), HHS Hydroponics, Revvon Auto Parts, VenomTS
- Core Team: Nabil Rahman (Founder & Lead Dev, Barishal Sadar), Maruf (Lead Software & n8n Developer, Barishal), Tonin (SEO & Paid Ads Lead, Barishal), Nafizur Rahman (All-Rounder Full-Stack Specialist, Jatrabari, Dhaka).
Return ONLY raw valid JSON matching the requested schema (no markdown code fences).`;

  const prompt = `Write a unique, practical, high-ranking SEO article for date ${dateStr} focused on: "${topic.industry}" and primary keyword "${topic.focusKeyword}", highlighting how Nabil Rahman designs and delivers this solution for businesses in Bangladesh and globally.
Return JSON with keys:
slug (lowercase hyphenated, include nabil-rahman), title, metaTitle, description, category ("Developer Portfolio"), readTime ("5 min read"), keywords (array of 5-7 SEO strings including Nabil Rahman), ctaLabel, ctaHref ("${topic.ctaHref}"), howToTitle, steps (array of exactly 3 {title, description}), sections (array of 2 {heading, paragraphs: [2 paragraphs], bullets: [3 bullets]}), faqs (array of 3 {question, answer}).`;

  const client = new GoogleGenAI({ apiKey });
  const modelsToTry = ['gemini-4-hydrogen', 'gemini-3.5-flash-lite'] as const;

  for (const model of modelsToTry) {
    try {
      const interaction = await Promise.race([
        client.interactions.create({
          model,
          system_instruction: systemInstruction,
          input: prompt,
        }),
        new Promise<never>((_, reject) =>
          setTimeout(() => reject(new Error(`Timeout on ${model}`)), 15000)
        ),
      ]);

      const raw = (interaction.output_text || '')
        .trim()
        .replace(/^```(?:json)?/i, '')
        .replace(/```$/i, '')
        .trim();

      if (!raw) continue;
      const parsed = GeneratedBlogPostSchema.parse(JSON.parse(raw));
      let finalSlug = slugify(parsed.slug);
      if (existingSlugs.has(finalSlug)) {
        finalSlug = `${finalSlug}-${dateStr}`;
      }

      return {
        ...parsed,
        slug: finalSlug,
        publishedAt: dateStr,
        updatedAt: dateStr,
        featuredImage: portrait,
      };
    } catch (err) {
      console.error(`AutoBlog Gemini (${model}) error:`, err);
    }
  }

  return null;
}

export async function getDbAutoBlogPosts(now: Date = new Date()): Promise<BlogPost[]> {
  const sql = getNeonClient();
  if (!sql) return [];

  try {
    const rows = await Promise.race([
      (async () => {
        await ensureAutoBlogTable(sql);
        const todayStr = now.toISOString().slice(0, 10);
        return await sql`
          SELECT post_json
          FROM auto_blog_posts
          WHERE published_at <= ${todayStr}
          ORDER BY published_at DESC;
        `;
      })(),
      new Promise<any[]>((resolve) => setTimeout(() => resolve([]), 2500)),
    ]);

    const posts: BlogPost[] = [];
    for (const row of rows) {
      const data = typeof row.post_json === 'string' ? JSON.parse(row.post_json) : row.post_json;
      if (data && data.slug && isBlogPostPublished(data, now)) {
        posts.push(data as BlogPost);
      }
    }
    return posts;
  } catch (err) {
    console.error('getDbAutoBlogPosts error:', err);
    return [];
  }
}

export async function getAllPublishedBlogPostsAsync(now: Date = new Date()): Promise<BlogPost[]> {
  const staticPosts = getPublishedBlogPosts(now);
  const dbPosts = await getDbAutoBlogPosts(now);
  if (dbPosts.length === 0) return staticPosts;

  const seen = new Set<string>();
  const combined: BlogPost[] = [];
  for (const post of [...dbPosts, ...staticPosts]) {
    if (!seen.has(post.slug)) {
      seen.add(post.slug);
      combined.push(post);
    }
  }

  return combined.sort(
    (a, b) =>
      Date.parse(`${b.publishedAt}T00:00:00Z`) - Date.parse(`${a.publishedAt}T00:00:00Z`)
  );
}

export async function getPublishedBlogPostBySlugAsync(
  slug: string,
  now: Date = new Date()
): Promise<BlogPost | undefined> {
  const staticMatch = getBlogPostBySlug(slug, now);
  if (staticMatch) return staticMatch;

  const dbPosts = await getDbAutoBlogPosts(now);
  return dbPosts.find((p) => p.slug === slug);
}

export async function ensureDailyAutoPostForToday(now: Date = new Date()): Promise<{
  mode: 'scheduled_static' | 'existing_db' | 'generated_db' | 'no_db';
  slug: string | null;
  publishedAt: string;
}> {
  const todayStr = now.toISOString().slice(0, 10);

  // 1. Check if our 30-day scheduled static calendar already has a post unlocking today
  const scheduledToday = BLOG_POSTS.find((p) => p.publishedAt === todayStr);
  if (scheduledToday) {
    return {
      mode: 'scheduled_static',
      slug: scheduledToday.slug,
      publishedAt: todayStr,
    };
  }

  // 2. Otherwise (Day 31+ onwards!), check/generate 1 daily portfolio SEO post in Postgres
  const sql = getNeonClient();
  if (!sql) {
    return { mode: 'no_db', slug: null, publishedAt: todayStr };
  }

  await ensureAutoBlogTable(sql);

  const existing = await sql`
    SELECT slug FROM auto_blog_posts WHERE published_at = ${todayStr} LIMIT 1;
  `;
  if (existing.length > 0) {
    return {
      mode: 'existing_db',
      slug: existing[0].slug,
      publishedAt: todayStr,
    };
  }

  const allExistingDb = await sql`SELECT slug FROM auto_blog_posts;`;
  const existingSlugs = new Set<string>([
    ...BLOG_POSTS.map((p) => p.slug),
    ...allExistingDb.map((r: any) => String(r.slug)),
  ]);

  const dayOffset = Math.max(
    0,
    Math.floor((Date.parse(`${todayStr}T00:00:00Z`) - Date.parse('2027-06-02T00:00:00Z')) / 86400000)
  );

  const newPost =
    (await generatePortfolioPostWithGemini(todayStr, dayOffset, existingSlugs)) ||
    buildDeterministicPortfolioPost(todayStr, dayOffset);

  if (existingSlugs.has(newPost.slug)) {
    newPost.slug = `${newPost.slug}-${Date.now().toString(36)}`;
  }

  await sql`
    INSERT INTO auto_blog_posts (slug, published_at, post_json)
    VALUES (${newPost.slug}, ${todayStr}, ${JSON.stringify(newPost)}::jsonb)
    ON CONFLICT (published_at) DO NOTHING;
  `;

  return {
    mode: 'generated_db',
    slug: newPost.slug,
    publishedAt: todayStr,
  };
}
