'use client';

import React, { useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import BrandLogo from '@/components/BrandLogo';
import { ThemeToggle } from '@/components/ThemeToggle';
import AuthControl from '@/components/AuthControl';
import UpcomingToolsMenu from '@/components/UpcomingToolsMenu';
import { usePdfLanguage } from '@/components/pdf/PdfLanguageContext';
import { getPdfApiBase } from '@/lib/pdf/api';
import SocialLinks from '@/components/SocialLinks';
import { SUPPORT_EMAIL } from '@/lib/seo';
import {
  Globe,
  LayoutGrid,
  Minimize2,
  GitMerge,
  Split,
  FileImage,
  Image as ImageIcon,
  Lock,
  Unlock,
} from 'lucide-react';

export function PdfShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { lang, toggleLang, t } = usePdfLanguage();

  useEffect(() => {
    // Pre-warm the backend so it is awake with zero cold-start delay
    try {
      fetch(`${getPdfApiBase()}/health`, { method: 'GET', keepalive: true }).catch(() => {});
    } catch {}
  }, []);

  const navItems = [
    { href: '/pdf-converter', label: t('nav_all_tools'), icon: LayoutGrid },
    { href: '/pdf-converter/compress', label: t('tool_compress_title'), icon: Minimize2 },
    { href: '/pdf-converter/merge', label: t('tool_merge_title'), icon: GitMerge },
    { href: '/pdf-converter/split', label: t('tool_split_title'), icon: Split },
    { href: '/pdf-converter/jpg-to-pdf', label: t('tool_jpg_to_pdf_title'), icon: FileImage },
    { href: '/pdf-converter/pdf-to-jpg', label: t('tool_pdf_to_jpg_title'), icon: ImageIcon },
    { href: '/pdf-converter/protect', label: t('tool_protect_title'), icon: Lock },
    { href: '/pdf-converter/unlock', label: t('tool_unlock_title'), icon: Unlock },
  ];

  return (
    <div className="min-h-screen w-full overflow-x-hidden bg-slate-950 text-slate-100 selection:bg-indigo-500 selection:text-white flex flex-col">
      {/* Main SafeLink Header */}
      <header className="border-b border-slate-800/80 bg-slate-950/80 backdrop-blur-md sticky top-0 z-40">
        <div className="max-w-6xl mx-auto px-2.5 sm:px-6 h-14 sm:h-16 flex items-center justify-between gap-1 sm:gap-2">
          <Link href="/" className="hover:opacity-90 transition-opacity min-w-0 flex-shrink">
            <BrandLogo size="sm" subtitle="PDF Converter" />
          </Link>

          <nav className="flex items-center gap-1 sm:gap-2.5 flex-shrink-0">
            <button
              type="button"
              onClick={toggleLang}
              className="inline-flex items-center gap-1 px-1.5 sm:px-2.5 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-800 text-[11px] sm:text-xs font-semibold text-slate-200 transition-colors flex-shrink-0"
              title="Switch English / বাংলা"
            >
              <Globe className="hidden min-[390px]:inline w-3.5 h-3.5 text-rose-400 flex-shrink-0" />
              <span>{lang === 'en' ? 'বাংলা' : 'EN'}</span>
            </button>
            <ThemeToggle />
            <Link
              href="/blog"
              aria-label="Guides"
              className="hidden sm:inline-flex items-center gap-1.5 text-xs sm:text-sm font-medium text-slate-300 hover:text-white transition-colors sm:px-2.5 sm:py-1.5 rounded-lg sm:bg-transparent sm:border-0"
            >
              <span>Guides</span>
            </Link>
            <AuthControl />
            <UpcomingToolsMenu />
          </nav>
        </div>

        {/* Sub-navigation bar for all 7 PDF tools */}
        <div className="border-t border-slate-800/60 bg-slate-900/50">
          <div className="max-w-6xl mx-auto px-3 sm:px-6 py-2 flex items-center gap-1.5 overflow-x-auto no-scrollbar">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-all border ${
                    isActive
                      ? 'bg-indigo-600/20 text-indigo-300 border-indigo-500/40 shadow-sm'
                      : 'bg-transparent text-slate-400 border-transparent hover:text-white hover:bg-slate-800/60'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 w-full max-w-6xl mx-auto px-3.5 sm:px-6 py-8 sm:py-12">
        {children}
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-800/80 bg-slate-950/90 py-8 px-3 sm:px-6 text-xs text-slate-400">
        <div className="max-w-6xl mx-auto flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="text-center md:text-left space-y-2">
            <p className="font-semibold text-slate-300">
              SafeLinkNow PDF Converter &mdash; Free, Fast &amp; Private PDF Tools
            </p>
            <p className="text-slate-500">
              Uploaded files are automatically deleted within 15 minutes. Support:{' '}
              <a href={`mailto:${SUPPORT_EMAIL}`} className="text-indigo-400 hover:underline">
                {SUPPORT_EMAIL}
              </a>
            </p>
            <div className="flex items-center justify-center md:justify-start gap-2 pt-1">
              <span className="text-[11px] text-slate-500 uppercase tracking-wider font-semibold">Follow Us:</span>
              <SocialLinks iconSize="sm" />
            </div>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-2">
            <Link href="/" className="hover:text-white transition-colors">
              Shortener Home
            </Link>
            <Link href="/pdf-converter" className="hover:text-white transition-colors">
              PDF Converter
            </Link>
            <Link href="/blog" className="hover:text-white transition-colors">
              Guides &amp; Blog
            </Link>
            <Link href="/about" className="hover:text-white transition-colors">
              About
            </Link>
            <Link href="/privacy" className="hover:text-white transition-colors">
              Privacy
            </Link>
            <Link href="/terms" className="hover:text-white transition-colors">
              Terms
            </Link>
            <Link href="/contact" className="hover:text-white transition-colors">
              Contact
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
