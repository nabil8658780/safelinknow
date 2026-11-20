'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Link2, Download, Scissors, Sparkles } from 'lucide-react';

interface CategoryNavProps {
  className?: string;
}

export default function CategoryNav({ className = '' }: CategoryNavProps) {
  const pathname = usePathname();

  const categories = [
    {
      name: 'URL Shortener',
      href: '/',
      icon: Link2,
      badge: 'Protected Link',
      isActive: pathname === '/',
    },
    {
      name: 'Video Downloader',
      href: '/video-downloader',
      icon: Download,
      badge: 'Free MP4',
      isActive: pathname === '/video-downloader',
    },
    {
      name: 'Video Clipper',
      href: '/video-clipper',
      icon: Scissors,
      badge: 'AI 9:16 Shorts',
      isActive: pathname === '/video-clipper',
    },
  ];

  return (
    <nav
      aria-label="Tool Categories"
      className={`w-full max-w-2xl mx-auto px-3 sm:px-4 py-2 ${className}`}
    >
      <div className="flex items-center justify-center p-1 sm:p-1.5 rounded-2xl bg-slate-900/90 border border-slate-800 shadow-xl backdrop-blur-md gap-1 sm:gap-2">
        {categories.map((cat) => {
          const Icon = cat.icon;
          return (
            <Link
              key={cat.href}
              href={cat.href}
              className={`flex-1 flex flex-col sm:flex-row items-center justify-center gap-1 sm:gap-2 py-2 sm:py-2.5 px-2 sm:px-3 rounded-xl text-xs sm:text-sm font-semibold transition-all ${
                cat.isActive
                  ? 'bg-gradient-to-r from-indigo-600 to-indigo-500 text-white shadow-lg shadow-indigo-600/30 scale-[1.02]'
                  : 'text-slate-400 hover:text-white hover:bg-slate-800/60'
              }`}
            >
              <Icon className="w-4 h-4 flex-shrink-0" />
              <span className="truncate">{cat.name}</span>
              {cat.isActive && (
                <span className="hidden md:inline-flex items-center text-[10px] uppercase tracking-wider bg-white/20 text-white px-1.5 py-0.5 rounded-full font-bold ml-1">
                  {cat.badge}
                </span>
              )}
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
