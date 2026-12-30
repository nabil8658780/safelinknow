export const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL || 'https://safelinknow.xyz';

export const SUPPORT_EMAIL = 'nabil780295@gmail.com';

export const SOCIAL_LINKS = {
  facebook: 'https://www.facebook.com/share/1FMtwNVe8u/',
  tiktok: 'https://www.tiktok.com/@safelinknow?_r=1&_t=ZS-9Ba5oVJDmlB',
  twitter: 'https://x.com/Safelinknow',
  reddit: 'https://www.reddit.com/user/Safelinknow/',
  pinterest: 'https://www.pinterest.com/nabil780294/',
};

export const SITE_NAME = 'SafeLinkNow';
export const SITE_TITLE =
  'SafeLinkNow — Free URL Shortener with QR Codes & Click Counts';
export const SITE_DESCRIPTION =
  'SafeLinkNow is a free URL shortener. Short links go straight to your page, with QR codes and live click counts. No signup needed.';

export const SEO_KEYWORDS = [
  'safelinknow',
  'safelinknow.xyz',
  'url shortener',
  'free url shortener',
  'short link generator',
  'short link without signup',
  'short link with qr code',
  'short link click counter',
];

export interface SeoFaqItem {
  question: string;
  answer: string;
}

export const HOME_FAQS: SeoFaqItem[] = [
  {
    question: 'What happens when someone opens my short link?',
    answer:
      'They go straight to your page. You can turn on a 5-second countdown page for a link, but it is off by default.',
  },
  {
    question: 'What do social media crawlers see?',
    answer:
      'The same thing as every visitor. The short link redirects to your page, so a crawler that follows it reads the title and image from your page.',
  },
  {
    question: 'Can I change where a short link leads?',
    answer:
      'Yes. Open the link in your history, in the same browser you created it with, and enter a new destination. The short link and its QR code stay the same.',
  },
  {
    question: 'Do I need an account?',
    answer:
      'No. You can create links, download QR codes, and see click counts without signing up. Your link history is saved in your browser.',
  },
  {
    question: 'Which links are not allowed?',
    answer:
      'Phishing, malware, and scam pages, raw IP addresses, and links from other URL shorteners. Links that break the rules are turned off.',
  },
];
