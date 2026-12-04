'use client';

import { useState, useRef, useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  MoreVertical,
  Download,
  Scissors,
  Sparkles,
  Clock,
  FileText,
  CheckCircle2,
  Link2,
  BookOpen,
  User,
} from 'lucide-react';

interface UpcomingToolsMenuProps {
  className?: string;
}

export default function UpcomingToolsMenu({ className = '' }: UpcomingToolsMenuProps) {
  const [isOpen, setIsOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const pathname = usePathname();

  // Close when clicking outside
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }

    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isOpen]);

  // Close on Escape key
  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        setIsOpen(false);
      }
    }

    if (isOpen) {
      document.addEventListener('keydown', handleKeyDown);
    }
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen]);

  const menuTools = [
    {
      name: 'URL Shortener',
      description: 'Facebook-Safe Short Links & 5s Smart Gate',
      href: '/',
      icon: Link2,
      badge: 'Live',
      isPublic: true,
      color: 'from-emerald-500/20 to-teal-500/20 text-emerald-400 border-emerald-500/30',
    },
    {
      name: 'PDF Converter',
      description: 'Compress, Merge, Split, JPG ↔ PDF, Lock & Unlock',
      href: '/pdf-converter',
      icon: FileText,
      badge: 'Live',
      isPublic: true,
      color: 'from-rose-500/20 to-indigo-500/20 text-rose-400 border-rose-500/30',
    },
    {
      name: 'Guides & Tutorials',
      description: 'Link Safety, QR Tips & Free PDF How-To Guides',
      href: '/blog',
      icon: BookOpen,
      badge: 'Live',
      isPublic: true,
      color: 'from-indigo-500/20 to-cyan-500/20 text-indigo-400 border-indigo-500/30',
    },
    {
      name: 'Video Downloader',
      description: 'TikTok No-Watermark, Reels, FB, X & MP3 Saver',
      href: '/video-downloader',
      icon: Download,
      badge: 'Live',
      isPublic: true,
      color: 'from-blue-500/20 to-indigo-500/20 text-blue-400 border-blue-500/30',
    },
    {
      name: 'AI Video Clipper',
      description: 'YouTube to 9:16 Viral Shorts & Animated Subtitles',
      href: '/video-clipper',
      icon: Scissors,
      badge: 'Live',
      isPublic: true,
      color: 'from-amber-500/20 to-rose-500/20 text-amber-400 border-amber-500/30',
    },
    {
      name: 'Nabil Rahman Portfolio',
      description: 'Web & Mobile App Developer — Projects & Contact',
      href: '/nabil-rahman',
      icon: User,
      badge: 'Portfolio',
      isPublic: true,
      color: 'from-violet-500/20 to-blue-500/20 text-violet-400 border-violet-500/30',
    },
  ];

  return (
    <div className={`relative inline-block text-left ${className}`} ref={menuRef}>
      {/* 3-Dots / Menu Trigger Button */}
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        aria-expanded={isOpen}
        aria-haspopup="true"
        aria-label="Tools & Projects Menu"
        title="More Tools"
        className="inline-flex items-center gap-0.5 sm:gap-1.5 px-1.5 sm:px-2.5 py-1.5 rounded-xl bg-slate-900/90 hover:bg-slate-800 border border-slate-800 hover:border-slate-700 text-slate-300 hover:text-white text-[11px] sm:text-xs font-medium transition-all shadow-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/40 flex-shrink-0"
      >
        <MoreVertical className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-slate-400 flex-shrink-0" />
        <span className="hidden sm:inline font-semibold">More</span>
        <span className="inline-flex items-center gap-1 px-1.5 py-0.5 text-[10px] font-bold rounded-full bg-emerald-500/15 text-emerald-300 border border-emerald-500/30">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
          Tools
        </span>
      </button>

      {/* Dropdown Menu */}
      {isOpen && (
        <div
          role="menu"
          aria-orientation="vertical"
          className="absolute right-0 mt-2 w-[min(19rem,calc(100vw-16px))] sm:w-80 rounded-2xl bg-slate-900/95 border border-slate-800/90 shadow-2xl backdrop-blur-xl z-50 p-2.5 animate-in fade-in slide-in-from-top-2 duration-150"
        >
          {/* Header */}
          <div className="px-3 py-2 border-b border-slate-800/70 mb-2">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-300 flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-emerald-400" />
                Tools &amp; Projects
              </span>
              <span className="text-[10px] text-emerald-400 font-semibold px-2 py-0.5 rounded-full bg-emerald-500/10 border border-emerald-500/20">
                5 Live Tools
              </span>
            </div>
            <p className="text-[11px] text-slate-400 mt-1">
              Switch between URL Shortener, PDF Converter &amp; upcoming tools.
            </p>
          </div>

          {/* List of Tools */}
          <div className="space-y-1.5">
            {menuTools.map((tool) => {
              const Icon = tool.icon;
              const isCurrent =
                tool.href === '/'
                  ? pathname === '/'
                  : pathname === tool.href || pathname?.startsWith(`${tool.href}/`);
              return tool.href === '/nabil-rahman' ? (
                <a
                  key={tool.href}
                  href={tool.href}
                  onClick={() => setIsOpen(false)}
                  className="group flex items-start gap-3 p-2.5 rounded-xl border transition-all text-left bg-violet-500/5 hover:bg-violet-500/10 border-violet-500/25 hover:border-violet-500/45"
                >
                  <div
                    className={`w-9 h-9 rounded-xl bg-gradient-to-br ${tool.color} border flex items-center justify-center flex-shrink-0 mt-0.5`}
                  >
                    <Icon className="w-4 h-4" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-1">
                      <span className="text-xs font-bold text-white group-hover:text-violet-300 transition-colors">
                        {tool.name}
                      </span>
                      <span className="inline-flex items-center gap-1 text-[10px] font-bold px-1.5 py-0.5 rounded bg-violet-500/15 text-violet-300 border border-violet-500/35">
                        <CheckCircle2 className="w-2.5 h-2.5" />
                        {tool.badge}
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-400 truncate mt-0.5">
                      {tool.description}
                    </p>
                  </div>
                </a>
              ) : (
                <Link
                  key={tool.href}
                  href={tool.href}
                  onClick={() => setIsOpen(false)}
                  className={`group flex items-start gap-3 p-2.5 rounded-xl border transition-all text-left ${
                    isCurrent
                      ? 'bg-indigo-500/15 border-indigo-500/50 ring-1 ring-indigo-500/30'
                      : tool.isPublic
                        ? 'bg-emerald-500/5 hover:bg-emerald-500/10 border-emerald-500/25 hover:border-emerald-500/45'
                        : 'hover:bg-slate-800/70 border-transparent hover:border-slate-700/60'
                  }`}
                >
                  <div
                    className={`w-9 h-9 rounded-xl bg-gradient-to-br ${tool.color} border flex items-center justify-center flex-shrink-0 mt-0.5`}
                  >
                    <Icon className="w-4 h-4" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-1">
                      <span className="text-xs font-bold text-white group-hover:text-indigo-300 transition-colors">
                        {tool.name}
                      </span>
                      {tool.isPublic ? (
                        <span className="inline-flex items-center gap-1 text-[10px] font-bold px-1.5 py-0.5 rounded bg-emerald-500/15 text-emerald-300 border border-emerald-500/35">
                          <CheckCircle2 className="w-2.5 h-2.5" />
                          {tool.badge}
                        </span>
                      ) : (
                        <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded bg-slate-800 text-amber-400 border border-amber-500/30">
                          {tool.badge}
                        </span>
                      )}
                    </div>
                    <p className="text-[11px] text-slate-400 truncate mt-0.5">
                      {tool.description}
                    </p>
                  </div>
                </Link>
              );
            })}
          </div>

          {/* Install App 1-Click Button */}
          <div className="mt-2 pt-2 border-t border-slate-800/70">
            <button
              type="button"
              onClick={() => {
                setIsOpen(false);
                if (typeof window !== 'undefined') {
                  window.dispatchEvent(new Event('safelink-open-install'));
                }
              }}
              className="w-full flex items-center justify-between gap-2.5 p-2.5 rounded-xl bg-indigo-600/15 hover:bg-indigo-600/25 border border-indigo-500/35 text-left transition-all"
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <img
                  src="/icon-48x48.png"
                  alt=""
                  width={28}
                  height={28}
                  className="w-7 h-7 rounded-lg flex-shrink-0"
                />
                <div className="min-w-0">
                  <span className="block text-xs font-bold text-white truncate">
                    Install SafeLinkNow App
                  </span>
                  <span className="block text-[10px] text-indigo-200 truncate">
                    ১ ক্লিকে ফোনে অ্যাপ ডাউনলোড করুন
                  </span>
                </div>
              </div>
              <Download className="w-4 h-4 text-indigo-300 flex-shrink-0" />
            </button>
          </div>

          {/* Footer note */}
          <div className="mt-2 pt-2 border-t border-slate-800/60 px-2 flex items-center justify-between text-[10px] text-slate-500">
            <span className="flex items-center gap-1">
              <Clock className="w-3 h-3 text-slate-400" /> 100% Free &amp; No Login
            </span>
            <span className="text-slate-500 font-medium">SafeLinkNow Suite</span>
          </div>
        </div>
      )}
    </div>
  );
}
