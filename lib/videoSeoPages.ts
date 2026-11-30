export interface VideoPlatformSeoPage {
  slug: string;
  navLabel: string;
  badge: string;
  h1: string;
  subtitle: string;
  metaTitle: string;
  metaDescription: string;
  keywords: string[];
  placeholder: string;
  preferredTab: 'video' | 'audio';
  howToTitle: string;
  steps: { title: string; desc: string }[];
  faqs: { question: string; answer: string }[];
}

export const VIDEO_PLATFORM_PAGES: VideoPlatformSeoPage[] = [
  {
    slug: 'tiktok-no-watermark',
    navLabel: 'TikTok No Watermark',
    badge: 'Free TikTok HD MP4 • No Signup',
    h1: 'TikTok Video Downloader Without Watermark Online Free',
    subtitle:
      'Download TikTok videos without watermark free with no signup on mobile and PC. Save clean HD MP4 videos and original audio in one click.',
    metaTitle: 'TikTok Video Downloader No Watermark Online Free — HD MP4 No Signup',
    metaDescription:
      'Free TikTok downloader with no watermark in HD. Download TikTok without watermark free with no signup on Android, iPhone, or PC in seconds.',
    keywords: [
      'tiktok video downloader no watermark online free',
      'download tiktok without watermark free no signup',
      'tiktok no watermark downloader for mobile',
      'free tiktok downloader no watermark hd',
      'save tiktok video without logo mp4',
    ],
    placeholder: 'Paste TikTok video link (https://www.tiktok.com/... or https://vt.tiktok.com/...)',
    preferredTab: 'video',
    howToTitle: 'How to Download TikTok Videos Without Watermark Free',
    steps: [
      {
        title: 'Copy the TikTok Share Link',
        desc: 'Open the TikTok app or website, tap Share on any public video, and select Copy Link.',
      },
      {
        title: 'Paste Link & Auto-Detect',
        desc: 'Paste the link above and click Download—SafeLinkNow fetches clean HD (No Watermark) and SD streams.',
      },
      {
        title: 'Save HD MP4 Without Watermark',
        desc: 'Tap Download beside HD (No Watermark) to save the clean MP4 directly to your mobile gallery or PC.',
      },
    ],
    faqs: [
      {
        question: 'Is this TikTok no watermark downloader free with no signup?',
        answer:
          'Yes! SafeLinkNow lets you download TikTok videos without watermark online free with zero registration, watermarks, or app installs.',
      },
      {
        question: 'Does the TikTok no watermark downloader work on mobile (Android & iPhone)?',
        answer:
          'Yes. Open SafeLinkNow inside Chrome on Android or Safari on iOS, paste the TikTok link, and tap Download to save HD MP4 directly.',
      },
      {
        question: 'Can I also save the TikTok background sound as MP3?',
        answer:
          'Yes. Switch to the Audio tab on the result card or use our dedicated TikTok to MP3 converter to save the audio track.',
      },
    ],
  },
  {
    slug: 'tiktok-to-mp3',
    navLabel: 'TikTok to MP3 Audio',
    badge: 'TikTok Audio Extractor • Free MP3',
    h1: 'TikTok to MP3 Converter Online Free — Extract TikTok Audio',
    subtitle:
      'Download TikTok video as MP3 audio online for free with no signup. Save original songs, voiceovers, and trending sounds straight to your phone or computer.',
    metaTitle: 'TikTok to MP3 Converter Online Free — Download TikTok Video as MP3',
    metaDescription:
      'Convert TikTok to MP3 online free with no signup. Extract and download TikTok video audio as high-quality MP3 on Android, iPhone, or desktop.',
    keywords: [
      'tiktok to mp3 converter online free',
      'download tiktok video as mp3 free',
      'extract audio from tiktok online free',
      'tiktok sound downloader mp3 no signup',
    ],
    placeholder: 'Paste TikTok link to extract MP3 audio (https://www.tiktok.com/...)',
    preferredTab: 'audio',
    howToTitle: 'How to Download TikTok Video as MP3 Free',
    steps: [
      {
        title: 'Copy the TikTok Video URL',
        desc: 'Open TikTok, tap Share on the video whose sound you want, and tap Copy Link.',
      },
      {
        title: 'Paste into TikTok to MP3 Converter',
        desc: 'Paste your copied URL above and hit Download—the Audio tab opens automatically.',
      },
      {
        title: 'Download MP3 Audio File',
        desc: 'Tap Download on the Original Audio MP3 track to save it immediately to your device.',
      },
    ],
    faqs: [
      {
        question: 'Do I need an account to convert TikTok to MP3?',
        answer:
          'No signup or software installation is required—paste any public TikTok link and save the MP3 track for free.',
      },
      {
        question: 'Can I still download the HD MP4 video from this page?',
        answer:
          'Yes! Switch between the Audio and Video tabs anytime to grab either the MP3 sound or the watermark-free HD MP4 video.',
      },
    ],
  },
  {
    slug: 'facebook-reels',
    navLabel: 'Facebook Reels Downloader',
    badge: 'FB Reels & Video • HD MP4',
    h1: 'Facebook Reels Downloader Without Watermark — Free HD MP4',
    subtitle:
      'Download Facebook Reels and public Facebook videos without watermark in crisp HD 1080p/720p MP4 online for free with no login.',
    metaTitle: 'Facebook Reels Downloader No Watermark — Download FB Reels HD Free',
    metaDescription:
      'Free Facebook Reels downloader with no watermark. Download Facebook Reels and public FB videos in HD MP4 online free on mobile or desktop.',
    keywords: [
      'facebook reels downloader no watermark',
      'download facebook reels without watermark',
      'reels downloader facebook no watermark',
      'facebook video downloader hd online free',
    ],
    placeholder: 'Paste Facebook Reel or fb.watch link (https://www.facebook.com/reel/...)',
    preferredTab: 'video',
    howToTitle: 'How to Download Facebook Reels Without Watermark',
    steps: [
      {
        title: 'Copy Facebook Reel Link',
        desc: 'Tap Share on any public Facebook Reel or video post and tap Copy Link.',
      },
      {
        title: 'Paste & Inspect Qualities',
        desc: 'Paste the `facebook.com/reel` or `fb.watch` URL above and press Download.',
      },
      {
        title: 'Save Clean HD or SD MP4',
        desc: 'Click Download next to your preferred HD or SD resolution to save without watermarks.',
      },
    ],
    faqs: [
      {
        question: 'Does Facebook Reels Downloader add any watermark?',
        answer:
          'Never. SafeLinkNow extracts the clean original MP4 video directly from Facebook without adding logos or watermarks.',
      },
      {
        question: 'Why did a Facebook video fail to download?',
        answer:
          'Only public Facebook Reels and videos can be extracted. Friends-only or private group videos are protected and cannot be accessed.',
      },
    ],
  },
  {
    slug: 'twitter-x',
    navLabel: 'X / Twitter Video Saver',
    badge: 'X / Twitter HD MP4 • Free',
    h1: 'X (Twitter) Video Downloader Online Free — Save MP4 Clips',
    subtitle:
      'Download public X (Twitter) videos and clips in HD or SD MP4 online for free with no signup on iPhone, Android, or PC.',
    metaTitle: 'X Twitter Video Downloader Online Free — Save Twitter Videos MP4',
    metaDescription:
      'Free X (Twitter) video downloader online. Paste any x.com or twitter.com post URL to save HD and SD MP4 videos in one click with no signup.',
    keywords: [
      'x twitter video downloader online free',
      'twitter video downloader mp4 free no signup',
      'download x video online hd',
      'save twitter video to phone free',
    ],
    placeholder: 'Paste X / Twitter post link (https://x.com/.../status/...)',
    preferredTab: 'video',
    howToTitle: 'How to Save X (Twitter) Videos as MP4 Free',
    steps: [
      {
        title: 'Copy the X / Tweet Link',
        desc: 'Tap the Share icon under any public X post with a video and choose Copy Link.',
      },
      {
        title: 'Paste x.com or twitter.com Link',
        desc: 'Paste the copied post link into the input box above and press Download.',
      },
      {
        title: 'Choose HD Resolution & Save',
        desc: 'Pick the highest MP4 resolution (1080p, 720p, or 480p) to download straight to your device.',
      },
    ],
    faqs: [
      {
        question: 'Does this downloader work with both x.com and twitter.com URLs?',
        answer:
          'Yes! Both modern `x.com` links and classic `twitter.com` status URLs are detected and supported automatically.',
      },
      {
        question: 'Is X / Twitter Video Downloader completely free?',
        answer:
          'Yes, 100% free with no account registration, watermarks, or download caps.',
      },
    ],
  },
];

export function getVideoPlatformBySlug(slug: string): VideoPlatformSeoPage | undefined {
  return VIDEO_PLATFORM_PAGES.find((p) => p.slug === slug);
}
