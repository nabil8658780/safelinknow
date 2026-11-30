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
  'SafeLinkNow — Facebook-Safe URL Shortener, 5s Smart Gate & Editable Short Links';
export const SITE_DESCRIPTION =
  'SafeLinkNow is a free Facebook-safe URL shortener, anti-bypass 5s smart gate generator, online PDF converter, and social video downloader. Create permanent short links that work on Facebook & Messenger without getting blocked.';

export const SEO_KEYWORDS = [
  'safelinknow',
  'safelinknow.xyz',
  'facebook safe url shortener',
  'facebook safe short links',
  'short links that work on facebook',
  'facebook friendly url shortener',
  'anti bypass url shortener',
  'smart gate url shortener',
  'permanent short link with editable destination',
  'facebook safe short link generator',
  'short link for facebook without getting blocked',
  '5 second smart gate shortener',
  'url shortener with countdown gate',
  'safe short links for facebook messenger',
  'facebook bio safe short link',
  'permanent short url that can be updated',
  'anti bot url shortener for facebook',
];

export interface SeoFaqItem {
  question: string;
  answer: string;
}

export const HOME_FAQS: SeoFaqItem[] = [
  {
    question: 'Why is SafeLinkNow a Facebook-safe URL shortener?',
    answer:
      'SafeLinkNow generates clean /s/code short links with verified OpenGraph previews and bot filtering, giving you Facebook-safe short links that work on Facebook posts, Messenger, comments, and bios without getting blocked.',
  },
  {
    question: 'How does the 5-second smart gate anti-bypass URL shortener work?',
    answer:
      'Destination URLs stay hidden from scraper bots until visitors pass a 5-second smart countdown gate verified by a cryptographic HMAC token—or you can toggle 0-second instant redirect anytime.',
  },
  {
    question: 'How do I create a permanent short link with an editable destination?',
    answer:
      'SafeLinkNow provides a permanent short URL (/go) whose target destination can be updated anytime without breaking previously shared links or printed QR codes.',
  },
  {
    question: 'Can I create safe short links for Facebook Messenger without signing up?',
    answer:
      'Yes. SafeLinkNow Guest Mode lets you generate Facebook-friendly short links, toggle the 5-second countdown gate, download QR codes, and view bot-filtered clicks for free with no signup required.',
  },
];
