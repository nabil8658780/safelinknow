import type { BlogFeaturedImage, BlogPost } from './blog';
import { PORTFOLIO_TOPIC_SPECS, type PortfolioTopicSpec } from './fiveMonthPortfolioSpecs';
import { TOOL_TOPIC_SPECS, type ToolTopicSpec } from './fiveMonthToolSpecs';

const PORTFOLIO_PORTRAITS: BlogFeaturedImage[] = [
  {
    url: '/nabil-rahman/images/nabil-rahman-developer-dhaka.jpg',
    alt: 'Nabil Rahman — App & Web Developer in Barishal Sadar & Dhaka, Bangladesh',
    caption:
      'Nabil Rahman, Founder & Lead Full-Stack Web and Mobile App Developer (Barishal Sadar, Bangladesh).',
  },
  {
    url: '/nabil-rahman/images/nabil-rahman-web-app-developer.png',
    alt: 'Nabil Rahman — React, Next.js & Flutter Mobile App Developer',
    caption:
      'Custom web platforms, Flutter Android/iOS apps, and automation software built by Nabil Rahman.',
  },
  {
    url: '/nabil-rahman/images/nabil-rahman-bangladesh-portrait.png',
    alt: 'Nabil Rahman — Software, n8n Automation & SEO Specialist in Bangladesh',
    caption:
      '7+ years of engineering experience and 10+ live commercial platforms by Nabil Rahman.',
  },
  {
    url: '/nabil-rahman/images/nabil-rahman-dhaka-bangladesh.jpg',
    alt: 'Nabil Rahman — App & Web Developer Serving Barishal, Dhaka & Global Clients',
    caption:
      'Direct founder consultation and full-stack delivery with Nabil Rahman (+880 1634-102999).',
  },
];

function addDaysUtc(startDateStr: string, offsetDays: number): string {
  const baseMs = Date.parse(`${startDateStr}T00:00:00Z`);
  const d = new Date(baseMs + offsetDays * 86400000);
  return d.toISOString().slice(0, 10);
}

function buildPortfolioPost(spec: PortfolioTopicSpec, dateStr: string): BlogPost {
  return {
    slug: spec.slug,
    title: `${spec.topic} — Complete Guide by Nabil Rahman`,
    metaTitle: spec.metaTitle,
    description: `${spec.solutionSummary} Built with ${spec.stack} for ${spec.audience}.`,
    category: 'Developer Portfolio',
    publishedAt: dateStr,
    updatedAt: dateStr,
    readTime: '5 min read',
    keywords: [
      spec.primaryKeyword,
      ...spec.secondaryKeywords,
      'Nabil Rahman',
      'Nabil Rahman App and Web Developer',
      'Nabil Rahman Barishal Bangladesh',
    ],
    ctaLabel: spec.ctaLabel,
    ctaHref: spec.ctaHref,
    howToTitle: `How Nabil Rahman Delivers ${spec.topic}`,
    featuredImage: PORTFOLIO_PORTRAITS[spec.portraitIndex],
    steps: [
      { title: spec.step1.title, description: spec.step1.desc },
      { title: spec.step2.title, description: spec.step2.desc },
      { title: spec.step3.title, description: spec.step3.desc },
    ],
    sections: [
      {
        heading: `Why ${spec.audience.charAt(0).toUpperCase() + spec.audience.slice(1)} Need Better Software`,
        paragraphs: [
          spec.problemStatement,
          `${spec.solutionSummary} Engineered with ${spec.stack}, this architecture emphasizes sub-second mobile loading, clean security boundaries, and measurable conversion growth.`,
        ],
        bullets: spec.deliverables,
      },
      {
        heading: 'Direct Lead-Engineer Delivery from Barishal Sadar & Dhaka',
        paragraphs: [
          'With 7+ years of production experience and 10+ live deployments—including SafeLinkNow (safelinknow.xyz), ToLetMap BD (toletmapbd.com), Din A Doa on Google Play, Oxygen Sheba (oxygensheba.com), HHS Hydroponics, Revvon Auto Parts, and VenomTS—Nabil Rahman leads every architecture decision directly alongside his core team (Maruf for Software & n8n Automation, Tonin for SEO & Paid Ads, and Nafizur Rahman in Jatrabari, Dhaka).',
        ],
      },
    ],
    faqs: [
      {
        question: spec.faqQuestion,
        answer: spec.faqAnswer,
      },
      {
        question: 'How do I contact Nabil Rahman to discuss a project or timeline?',
        answer:
          'Visit https://safelinknow.xyz/nabil-rahman, message or call +880 1634-102999 on WhatsApp, or email nabil780295@gmail.com for a direct consultation.',
      },
      {
        question: 'Can Nabil Rahman pair software development with n8n automation and Google SEO?',
        answer:
          'Yes. Every web and mobile platform can include custom n8n WhatsApp/CRM pipelines, Technical & Local SEO, and Meta/Google/TikTok/X Paid Ads tracking.',
      },
    ],
  };
}

function buildToolPost(spec: ToolTopicSpec, dateStr: string): BlogPost {
  return {
    slug: spec.slug,
    title: spec.title,
    metaTitle: spec.metaTitle,
    description: spec.description,
    category: spec.category,
    publishedAt: dateStr,
    updatedAt: dateStr,
    readTime: '4 min read',
    keywords: spec.keywords,
    ctaLabel: spec.ctaLabel,
    ctaHref: spec.ctaHref,
    howToTitle: spec.howToTitle,
    steps: spec.steps,
    sections: [
      {
        heading: spec.sectionHeading,
        paragraphs: spec.paragraphs,
        bullets: spec.bullets,
      },
    ],
    faqs: spec.faqs,
  };
}

function createFiveMonthPosts(): BlogPost[] {
  const startDate = '2027-01-15';
  const posts: BlogPost[] = [];
  let pIdx = 0;
  let tIdx = 0;
  let dayOffset = 0;

  // Interleave ~3-4 Nabil Rahman portfolio posts per 1 SafeLinkNow tool post
  // across 138 consecutive days (2027-01-15 through 2027-06-01).
  while (pIdx < PORTFOLIO_TOPIC_SPECS.length || tIdx < TOOL_TOPIC_SPECS.length) {
    for (let i = 0; i < 4 && pIdx < PORTFOLIO_TOPIC_SPECS.length; i++) {
      posts.push(buildPortfolioPost(PORTFOLIO_TOPIC_SPECS[pIdx], addDaysUtc(startDate, dayOffset)));
      pIdx++;
      dayOffset++;
    }
    if (tIdx < TOOL_TOPIC_SPECS.length) {
      posts.push(buildToolPost(TOOL_TOPIC_SPECS[tIdx], addDaysUtc(startDate, dayOffset)));
      tIdx++;
      dayOffset++;
    }
  }

  return posts;
}

export const FIVE_MONTH_SCHEDULED_POSTS: BlogPost[] = createFiveMonthPosts();
