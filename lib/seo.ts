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

export const SITE_NAME = 'SafeLink';
export const SITE_TITLE = 'SafeLink — Permanent Short Link & Anti-Bypass URL Gateway';
export const SITE_DESCRIPTION =
  'Create one permanent short link with anti-bypass protection, instant QR code sharing, real-time click analytics, and a 10-second smart verification gate.';

export const SEO_KEYWORDS = [
  'SafeLink',
  'permanent short link',
  'URL shortener',
  'anti-bypass link protector',
  'verified link gateway',
  'QR code short link',
  'link click analytics',
  'smart countdown link',
  'bot protected short URL',
];

export interface SeoFaqItem {
  question: string;
  answer: string;
}

export const HOME_FAQS: SeoFaqItem[] = [
  {
    question: 'What is SafeLink permanent short link?',
    answer:
      'SafeLink gives you one fixed public short URL (/go) whose target destination you can update anytime without changing or breaking the shared link.',
  },
  {
    question: 'How does SafeLink anti-bypass protection work?',
    answer:
      'Destination URLs are never exposed in public HTML or unverified API responses. Visitors pass a 2-second human check and 10-second countdown before the server verifies an HMAC token and redirects.',
  },
  {
    question: 'Do I need to create an account to use SafeLink?',
    answer:
      'No. Guest Mode lets you update your permanent link, copy it, generate QR codes, and monitor live clicks immediately without signing up. Optional Email, Phone, Username, or Google login is available whenever you prefer.',
  },
  {
    question: 'How do click counts and live views stay accurate?',
    answer:
      'Every verified human redirect increments the persistent server counter and syncs automatically to the home page and live analytics dashboard.',
  },
];

