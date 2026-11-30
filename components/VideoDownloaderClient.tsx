'use client';

import React, { useState } from 'react';
import { Download, Link2, Loader2, Music, Video, X, ClipboardPaste, AlertCircle } from 'lucide-react';

const DIRECT_API_BASE = (
  process.env.NEXT_PUBLIC_VIDEO_DOWNLOADER_API || 'https://downloder2.vercel.app'
).replace(/\/$/, '');

interface DownloadOption {
  type?: string | null;
  quality: string;
  resolution: string;
  url: string;
  download_url?: string | null;
  ext: string;
  filesize_bytes?: number | null;
}

interface ExtractResponse {
  title: string;
  thumbnail?: string | null;
  duration?: number | null;
  uploader?: string | null;
  platform: string;
  source_url: string;
  mp4_url: string;
  downloads?: {
    hd?: DownloadOption | null;
    sd?: DownloadOption | null;
  };
  video_options?: DownloadOption[];
  audio_options?: DownloadOption[];
}

interface PlatformMeta {
  id: string;
  name: string;
  badgeClass: string;
  hosts: string[];
  icon: React.ReactNode;
}

const PLATFORMS: PlatformMeta[] = [
  {
    id: 'tiktok',
    name: 'TikTok',
    badgeClass: 'bg-rose-500/15 border-rose-500/35 text-rose-300',
    hosts: ['tiktok.com', 'vm.tiktok.com', 'vt.tiktok.com'],
    icon: (
      <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none">
        <rect width="24" height="24" rx="6" fill="#0F172A" stroke="#334155" />
        <path
          d="M14.6 6.2c.6 1.2 1.7 2 3 2.1v2.3c-1.1 0-2.1-.3-3-1v4.6a4.1 4.1 0 1 1-3.5-4.1v2.4a1.8 1.8 0 1 0 1.2 1.7V6.2h2.3z"
          fill="#25F4EE"
          transform="translate(-0.5 -0.4)"
        />
        <path
          d="M14.6 6.2c.6 1.2 1.7 2 3 2.1v2.3c-1.1 0-2.1-.3-3-1v4.6a4.1 4.1 0 1 1-3.5-4.1v2.4a1.8 1.8 0 1 0 1.2 1.7V6.2h2.3z"
          fill="#FE2C55"
          transform="translate(0.4 0.4)"
        />
        <path
          d="M14.6 6.2c.6 1.2 1.7 2 3 2.1v2.3c-1.1 0-2.1-.3-3-1v4.6a4.1 4.1 0 1 1-3.5-4.1v2.4a1.8 1.8 0 1 0 1.2 1.7V6.2h2.3z"
          fill="#FFFFFF"
        />
      </svg>
    ),
  },
  {
    id: 'instagram',
    name: 'Instagram',
    badgeClass: 'bg-pink-500/15 border-pink-500/35 text-pink-300',
    hosts: ['instagram.com', 'instagr.am'],
    icon: (
      <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none">
        <defs>
          <linearGradient id="ig-grad" x1="2" y1="22" x2="22" y2="2">
            <stop offset="0%" stopColor="#F58529" />
            <stop offset="50%" stopColor="#DD2A7B" />
            <stop offset="100%" stopColor="#8134AF" />
          </linearGradient>
        </defs>
        <rect width="24" height="24" rx="6" fill="url(#ig-grad)" />
        <rect x="6.5" y="6.5" width="11" height="11" rx="3.2" stroke="#fff" strokeWidth="1.7" />
        <circle cx="12" cy="12" r="2.7" stroke="#fff" strokeWidth="1.7" />
        <circle cx="15.4" cy="8.6" r="0.9" fill="#fff" />
      </svg>
    ),
  },
  {
    id: 'facebook',
    name: 'Facebook',
    badgeClass: 'bg-blue-500/15 border-blue-500/35 text-blue-300',
    hosts: ['facebook.com', 'fb.watch', 'fb.com'],
    icon: (
      <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none">
        <rect width="24" height="24" rx="6" fill="#1877F2" />
        <path
          d="M13.5 19v-6.2h2.1l.35-2.5H13.5V8.7c0-.72.2-1.2 1.25-1.2H16V5.3c-.22-.03-.98-.1-1.86-.1-1.85 0-3.14 1.12-3.14 3.2v1.9H8.8v2.5H11V19h2.5z"
          fill="#FFFFFF"
        />
      </svg>
    ),
  },
  {
    id: 'x',
    name: 'X / Twitter',
    badgeClass: 'bg-slate-500/15 border-slate-500/35 text-slate-200',
    hosts: ['x.com', 'twitter.com', 't.co'],
    icon: (
      <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none">
        <rect width="24" height="24" rx="6" fill="#090D16" stroke="#334155" />
        <path
          d="M16.9 6.5h2.1l-4.6 5.25 5.4 7.15h-4.2l-3.3-4.3-3.8 4.3H6.4l4.9-5.6L6.1 6.5h4.3l3 3.95 3.5-3.95zm-.75 11.15h1.15L9.85 7.7H8.6l7.55 9.95z"
          fill="#FFFFFF"
        />
      </svg>
    ),
  },
  {
    id: 'reddit',
    name: 'Reddit',
    badgeClass: 'bg-orange-500/15 border-orange-500/35 text-orange-300',
    hosts: ['reddit.com', 'redd.it', 'v.redd.it'],
    icon: (
      <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none">
        <rect width="24" height="24" rx="6" fill="#FF4500" />
        <circle cx="12" cy="13.2" r="5" fill="#fff" />
        <circle cx="10.2" cy="12.8" r="0.9" fill="#FF4500" />
        <circle cx="13.8" cy="12.8" r="0.9" fill="#FF4500" />
        <path
          d="M10.1 15.1c.6.5 1.3.7 1.9.7s1.3-.2 1.9-.7"
          stroke="#FF4500"
          strokeWidth="1.1"
          strokeLinecap="round"
        />
      </svg>
    ),
  },
  {
    id: 'vimeo',
    name: 'Vimeo',
    badgeClass: 'bg-sky-500/15 border-sky-500/35 text-sky-300',
    hosts: ['vimeo.com', 'player.vimeo.com'],
    icon: (
      <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none">
        <rect width="24" height="24" rx="6" fill="#1AB7EA" />
        <path
          d="M17.8 9.2c-.05 1.25-.92 2.95-2.6 5.1-1.74 2.24-3.2 3.36-4.4 3.36-.74 0-1.36-.68-1.88-2.04l-1.02-3.76c-.38-1.36-.78-2.04-1.22-2.04-.1 0-.42.2-.98.6l-.58-.76c.62-.54 1.23-1.09 1.82-1.63.82-.71 1.44-1.08 1.85-1.12.97-.1 1.56.57 1.79 1.99.24 1.53.41 2.48.5 2.86.28 1.27.59 1.9.93 1.9.26 0 .66-.42 1.19-1.26.53-.84.82-1.48.86-1.92.08-.73-.21-1.1-.86-1.1-.3 0-.62.07-.94.21.62-2.04 1.82-3.03 3.58-2.97 1.31.04 1.93.89 1.86 2.58z"
          fill="#FFFFFF"
        />
      </svg>
    ),
  },
  {
    id: 'pinterest',
    name: 'Pinterest',
    badgeClass: 'bg-red-500/15 border-red-500/35 text-red-300',
    hosts: ['pinterest.com', 'pin.it'],
    icon: (
      <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none">
        <rect width="24" height="24" rx="6" fill="#E60023" />
        <path
          d="M12.2 6.3c-3.1 0-4.9 2.05-4.9 4.3 0 1.05.56 2.36 1.45 2.77.14.06.21.03.24-.1.03-.1.15-.6.2-.83.02-.08.01-.15-.05-.22-.3-.36-.53-1.02-.53-1.63 0-1.57 1.2-3.1 3.24-3.1 1.77 0 3.01 1.18 3.01 2.88 0 1.92-.98 3.25-2.25 3.25-.7 0-1.23-.58-1.06-1.3.2-.85.6-1.76.6-2.37 0-.55-.3-1-.9-1-.71 0-1.28.74-1.28 1.72 0 .63.21 1.05.21 1.05l-.85 3.6c-.25 1.06-.04 2.36-.02 2.5.01.07.1.09.14.04.06-.08.84-1.04 1.1-2 .08-.28.43-1.66.43-1.66.22.43.88.79 1.58.79 2.08 0 3.58-1.9 3.58-4.25 0-2.26-1.85-3.94-4.24-3.94z"
          fill="#FFFFFF"
        />
      </svg>
    ),
  },
];

function detectPlatform(rawValue: string): {
  id: string;
  name: string;
  badgeClass: string;
  icon: React.ReactNode;
} | null {
  const value = rawValue.trim();
  if (!value) return null;

  let candidate = value;
  if (!/^https?:\/\//i.test(candidate)) {
    if (/^[a-z0-9.-]+\.[a-z]{2,}\//i.test(candidate)) {
      candidate = 'https://' + candidate;
    } else {
      return null;
    }
  }

  try {
    const parsed = new URL(candidate);
    if (!['http:', 'https:'].includes(parsed.protocol)) return null;
    const host = parsed.hostname.toLowerCase().replace(/^www\.|^m\.|^mobile\./, '');

    for (const p of PLATFORMS) {
      if (p.hosts.some((h) => host === h || host.endsWith('.' + h))) {
        return p;
      }
    }
    return {
      id: 'generic',
      name: host,
      badgeClass: 'bg-indigo-500/15 border-indigo-500/35 text-indigo-300',
      icon: <Link2 className="w-4 h-4 text-indigo-400" />,
    };
  } catch {
    return null;
  }
}

function formatDuration(seconds?: number | null): string {
  if (typeof seconds !== 'number' || !Number.isFinite(seconds) || seconds <= 0) return '';
  const total = Math.floor(seconds);
  const h = Math.floor(total / 3600);
  const m = Math.floor((total % 3600) / 60);
  const s = total % 60;
  const pad = (n: number) => String(n).padStart(2, '0');
  return h > 0 ? `${h}:${pad(m)}:${pad(s)}` : `${m}:${pad(s)}`;
}

function formatBytes(bytes?: number | null): string {
  if (typeof bytes !== 'number' || !Number.isFinite(bytes) || bytes <= 0) return '';
  const mb = bytes / (1024 * 1024);
  return mb >= 1 ? `${mb.toFixed(1)} MB` : `${Math.round(bytes / 1024)} KB`;
}

export interface VideoDownloaderClientProps {
  placeholder?: string;
  preferredTab?: 'video' | 'audio';
}

export default function VideoDownloaderClient({
  placeholder = 'Paste TikTok, Instagram, Facebook, X, Reddit or Pinterest link...',
  preferredTab = 'video',
}: VideoDownloaderClientProps = {}) {
  const [videoUrl, setVideoUrl] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<ExtractResponse | null>(null);
  const [activeTab, setActiveTab] = useState<'video' | 'audio'>(preferredTab);
  const [savingKey, setSavingKey] = useState<string | null>(null);

  const detected = detectPlatform(videoUrl);

  const handlePasteOrClear = async () => {
    if (videoUrl.trim()) {
      setVideoUrl('');
      setError(null);
      setResult(null);
      return;
    }

    if (typeof navigator !== 'undefined' && navigator.clipboard?.readText) {
      try {
        const text = await navigator.clipboard.readText();
        if (text) {
          setVideoUrl(text.trim());
          setError(null);
        }
      } catch {
        // Clipboard permission denied — user can paste manually
      }
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    let normalizedUrl = videoUrl.trim();
    if (!normalizedUrl) {
      setError('Please paste a valid public video URL first.');
      return;
    }

    if (!/^https?:\/\//i.test(normalizedUrl) && /^[a-z0-9.-]+\.[a-z]{2,}\//i.test(normalizedUrl)) {
      normalizedUrl = 'https://' + normalizedUrl;
      setVideoUrl(normalizedUrl);
    }

    try {
      const parsed = new URL(normalizedUrl);
      if (!['http:', 'https:'].includes(parsed.protocol)) {
        throw new Error('Invalid protocol');
      }
    } catch {
      setError('Please enter a valid http:// or https:// video link.');
      return;
    }

    setResult(null);
    setLoading(true);

    try {
      let response: Response;
      try {
        response = await fetch(`${DIRECT_API_BASE}/api/extract`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Accept: 'application/json',
          },
          body: JSON.stringify({ url: normalizedUrl }),
        });
      } catch {
        // Fallback to first-party Next.js proxy rewrite if direct connection is blocked
        response = await fetch('/api/video-downloader/extract', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Accept: 'application/json',
          },
          body: JSON.stringify({ url: normalizedUrl }),
        });
      }

      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        const msg =
          data?.detail ||
          (response.status === 429
            ? 'Too many requests. Please wait a minute and try again.'
            : 'Could not process this video link. Make sure it is public and from a supported platform.');
        setError(msg);
        return;
      }

      const parsedData = data as ExtractResponse;
      const vidList =
        Array.isArray(parsedData.video_options) && parsedData.video_options.length > 0
          ? parsedData.video_options
          : [parsedData.downloads?.hd, parsedData.downloads?.sd].filter(Boolean);
      const audList = Array.isArray(parsedData.audio_options) ? parsedData.audio_options : [];

      if (preferredTab === 'audio' && audList.length > 0) {
        setActiveTab('audio');
      } else {
        setActiveTab(vidList.length > 0 ? 'video' : 'audio');
      }
      setResult(parsedData);
      // Record real public video tool extraction in Admin activity (automatically ignored for Owner PC)
      try {
        if (window.localStorage.getItem('safelink_owner_pc') !== '1') {
          fetch('/api/analytics/visit', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              action: 'tool_use',
              path: window.location.pathname || '/video-downloader',
              details: `Extracted ${parsedData.platform || 'Social'} video`,
            }),
            keepalive: true,
          }).catch(() => {});
        }
      } catch {}
    } catch {
      setError('Network error while contacting the video server. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const triggerDirectDownload = (opt: DownloadOption, key: string) => {
    setSavingKey(key);
    const downloadHref = opt.download_url
      ? `${DIRECT_API_BASE}${opt.download_url}`
      : opt.url;

    const link = document.createElement('a');
    link.href = downloadHref;
    link.style.display = 'none';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    setTimeout(() => {
      setSavingKey((prev) => (prev === key ? null : prev));
    }, 2600);
  };

  const videoOptions: DownloadOption[] = result
    ? Array.isArray(result.video_options) && result.video_options.length > 0
      ? result.video_options
      : ([result.downloads?.hd, result.downloads?.sd].filter(Boolean) as DownloadOption[])
    : [];

  const audioOptions: DownloadOption[] =
    result && Array.isArray(result.audio_options) ? result.audio_options : [];

  const activeOptions = activeTab === 'audio' ? audioOptions : videoOptions;
  const durationLabel = formatDuration(result?.duration);

  return (
    <div className="w-full max-w-2xl mx-auto">
      <div className="relative bg-slate-900/85 border border-slate-800/90 rounded-2xl sm:rounded-3xl p-4 sm:p-7 shadow-2xl backdrop-blur-xl text-left">
        <div className="absolute inset-x-6 top-0 h-px bg-gradient-to-r from-transparent via-blue-400/50 to-transparent pointer-events-none" />

        {/* Input Form */}
        <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row gap-2.5 sm:gap-3" noValidate>
          <div className="relative flex-1 flex items-center">
            <span className="absolute left-3.5 w-6 h-6 flex items-center justify-center text-slate-400 pointer-events-none">
              {detected ? detected.icon : <Link2 className="w-5 h-5" />}
            </span>

            <input
              type="url"
              inputMode="url"
              autoComplete="off"
              spellCheck={false}
              value={videoUrl}
              onChange={(e) => {
                setVideoUrl(e.target.value);
                if (error) setError(null);
              }}
              disabled={loading}
              placeholder={placeholder}
              aria-label="Video URL"
              className="w-full min-h-[52px] pl-11 pr-20 py-3 rounded-xl sm:rounded-2xl bg-slate-950/90 border border-slate-800 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/25 text-white placeholder-slate-500 text-base sm:text-sm outline-none transition-all"
            />

            <button
              type="button"
              onClick={handlePasteOrClear}
              disabled={loading}
              title={videoUrl.trim() ? 'Clear input' : 'Paste from clipboard'}
              className="absolute right-2 min-h-[36px] px-3 rounded-lg bg-slate-800/90 hover:bg-slate-700 border border-slate-700 text-slate-200 text-xs font-semibold inline-flex items-center gap-1 transition-colors"
            >
              {videoUrl.trim() ? (
                <>
                  <X className="w-3.5 h-3.5" />
                  <span>Clear</span>
                </>
              ) : (
                <>
                  <ClipboardPaste className="w-3.5 h-3.5" />
                  <span>Paste</span>
                </>
              )}
            </button>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="min-h-[52px] sm:min-w-[156px] px-6 py-3 rounded-xl sm:rounded-2xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 disabled:opacity-60 text-white font-bold text-sm sm:text-base inline-flex items-center justify-center gap-2 shadow-lg shadow-blue-600/25 transition-all"
          >
            {loading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Fetching…</span>
              </>
            ) : (
              <>
                <Download className="w-4 h-4" />
                <span>Download</span>
              </>
            )}
          </button>
        </form>

        {/* Live Detected Platform Banner */}
        {detected && !loading && !result && (
          <div
            className={`mt-3 px-3.5 py-2 rounded-xl border flex items-center justify-between gap-2 text-xs sm:text-sm ${detected.badgeClass}`}
          >
            <div className="flex items-center gap-2 min-w-0">
              <span className="flex-shrink-0">{detected.icon}</span>
              <span className="font-semibold truncate">
                {detected.id === 'generic'
                  ? `Link from ${detected.name}`
                  : `${detected.name} video link detected`}
              </span>
            </div>
            <span className="px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 flex-shrink-0">
              Detected
            </span>
          </div>
        )}

        {/* Loading State */}
        {loading && (
          <div
            role="status"
            aria-live="polite"
            className="py-8 flex flex-col items-center justify-center gap-3 text-slate-300 text-sm"
          >
            <Loader2 className="w-9 h-9 text-blue-400 animate-spin" />
            <span>
              {detected && detected.id !== 'generic'
                ? `Fetching ${detected.name} video & audio streams…`
                : 'Fetching video details…'}
            </span>
          </div>
        )}

        {/* Error Box */}
        {error && (
          <div
            role="alert"
            className="mt-4 p-3.5 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs sm:text-sm flex items-start gap-2.5"
          >
            <AlertCircle className="w-4 h-4 text-rose-400 flex-shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        {/* Result Card */}
        {result && (
          <article className="mt-5 bg-slate-950/90 border border-slate-800 rounded-2xl overflow-hidden shadow-xl">
            {result.thumbnail && (
              <div className="relative w-full aspect-video bg-slate-950 overflow-hidden">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={result.thumbnail}
                  alt={result.title || 'Video thumbnail'}
                  className="w-full h-full object-cover"
                  loading="lazy"
                />
                {durationLabel && (
                  <span className="absolute right-2.5 bottom-2.5 px-2.5 py-1 rounded-lg bg-slate-950/85 backdrop-blur-md text-white text-xs font-bold border border-white/15">
                    {durationLabel}
                  </span>
                )}
              </div>
            )}

            <div className="p-4 sm:p-5 space-y-4">
              <div className="flex flex-wrap items-center gap-2 text-xs text-slate-400">
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-blue-500/15 border border-blue-500/30 text-blue-300 font-bold">
                  {detected?.icon}
                  <span>{result.platform || detected?.name || 'Video'}</span>
                </span>
                {result.uploader && <span>by {result.uploader}</span>}
              </div>

              <h2 className="text-sm sm:text-base font-bold text-white leading-snug break-words">
                {result.title || 'Untitled Video'}
              </h2>

              {/* Video / Audio Tabs */}
              <div
                role="tablist"
                className="grid grid-cols-2 gap-1.5 p-1 rounded-xl bg-slate-900 border border-slate-800"
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={activeTab === 'video'}
                  onClick={() => setActiveTab('video')}
                  className={`min-h-[38px] rounded-lg text-xs sm:text-sm font-bold inline-flex items-center justify-center gap-1.5 transition-all ${
                    activeTab === 'video'
                      ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  <Video className="w-4 h-4" />
                  <span>Video</span>
                  <span className="px-1.5 py-0.5 rounded-full text-[11px] bg-white/15">
                    {videoOptions.length}
                  </span>
                </button>

                <button
                  type="button"
                  role="tab"
                  disabled={audioOptions.length === 0}
                  aria-selected={activeTab === 'audio'}
                  onClick={() => audioOptions.length > 0 && setActiveTab('audio')}
                  className={`min-h-[38px] rounded-lg text-xs sm:text-sm font-bold inline-flex items-center justify-center gap-1.5 transition-all disabled:opacity-40 disabled:cursor-not-allowed ${
                    activeTab === 'audio'
                      ? 'bg-gradient-to-r from-purple-600 to-indigo-600 text-white shadow'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  <Music className="w-4 h-4" />
                  <span>Audio</span>
                  <span className="px-1.5 py-0.5 rounded-full text-[11px] bg-white/15">
                    {audioOptions.length}
                  </span>
                </button>
              </div>

              {/* Format Rows */}
              <div className="space-y-2.5">
                {activeOptions.length === 0 ? (
                  <p className="text-center text-xs text-slate-400 py-4">
                    {activeTab === 'audio'
                      ? 'No separate audio track available for this video.'
                      : 'No direct MP4 formats available.'}
                  </p>
                ) : (
                  activeOptions.map((opt, idx) => {
                    const rowKey = `${activeTab}-${idx}-${opt.resolution}`;
                    const isAudio = activeTab === 'audio';
                    const isSaving = savingKey === rowKey;
                    const sizeText = formatBytes(opt.filesize_bytes);
                    const extLabel = (opt.ext || (isAudio ? 'mp3' : 'mp4')).toUpperCase();

                    return (
                      <div
                        key={rowKey}
                        className="flex items-center justify-between gap-3 p-3 rounded-xl bg-slate-900/80 border border-slate-800"
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <span
                            className={`min-w-[58px] text-center px-2 py-1 rounded-lg text-xs font-extrabold border ${
                              isAudio
                                ? 'bg-purple-500/15 text-purple-300 border-purple-500/30'
                                : 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30'
                            }`}
                          >
                            {opt.resolution || extLabel}
                          </span>
                          <div className="min-w-0">
                            <p className="text-xs sm:text-sm font-bold text-white truncate">
                              {opt.quality || (isAudio ? 'Audio' : 'Video')}
                            </p>
                            <p className="text-[11px] text-slate-400">
                              {[extLabel, sizeText].filter(Boolean).join(' · ')}
                            </p>
                          </div>
                        </div>

                        <button
                          type="button"
                          disabled={isSaving}
                          onClick={() => triggerDirectDownload(opt, rowKey)}
                          className={`min-h-[40px] px-4 py-2 rounded-xl text-xs sm:text-sm font-bold inline-flex items-center gap-1.5 flex-shrink-0 transition-all ${
                            isAudio
                              ? 'bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white shadow-md shadow-purple-600/20'
                              : idx === 0
                                ? 'bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-400 hover:to-teal-500 text-white shadow-md shadow-emerald-600/20'
                                : 'bg-slate-800 hover:bg-slate-700 text-slate-100 border border-slate-700'
                          }`}
                        >
                          <Download className="w-3.5 h-3.5" />
                          <span>{isSaving ? 'Saving…' : 'Download'}</span>
                        </button>
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          </article>
        )}

        {/* Legal Disclaimer */}
        <p className="mt-4 px-3.5 py-2.5 rounded-xl bg-amber-500/10 border border-amber-500/25 text-amber-200/90 text-xs text-center font-medium">
          Download only content you own or have permission to use.
        </p>
      </div>

      {/* Feature Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 mt-4 text-center">
        <div className="p-3 rounded-2xl bg-slate-900/60 border border-slate-800/80">
          <strong className="block text-xs sm:text-sm text-white">Auto-Detect</strong>
          <span className="text-[11px] text-slate-400">Instant platform recognition</span>
        </div>
        <div className="p-3 rounded-2xl bg-slate-900/60 border border-slate-800/80">
          <strong className="block text-xs sm:text-sm text-white">No Watermark</strong>
          <span className="text-[11px] text-slate-400">Direct HD MP4 &amp; MP3</span>
        </div>
        <div className="p-3 rounded-2xl bg-slate-900/60 border border-slate-800/80">
          <strong className="block text-xs sm:text-sm text-white">Mobile Ready</strong>
          <span className="text-[11px] text-slate-400">Fast on Android &amp; iOS</span>
        </div>
      </div>
    </div>
  );
}
