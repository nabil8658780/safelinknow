'use client';

import React from 'react';
import Link from 'next/link';
import { usePdfLanguage } from '@/components/pdf/PdfLanguageContext';
import {
  Minimize2,
  GitMerge,
  Split,
  FileImage,
  Image as ImageIcon,
  Lock,
  Unlock,
  ArrowRight,
  ShieldCheck,
  Clock,
  Sparkles,
} from 'lucide-react';

export function PdfConverterHub() {
  const { t } = usePdfLanguage();

  const tools = [
    {
      href: '/pdf-converter/compress',
      title: t('tool_compress_title'),
      desc: t('tool_compress_desc'),
      icon: Minimize2,
      badgeBg: 'bg-rose-500/15 text-rose-400 border-rose-500/30',
      hoverBorder: 'hover:border-rose-500/50',
    },
    {
      href: '/pdf-converter/merge',
      title: t('tool_merge_title'),
      desc: t('tool_merge_desc'),
      icon: GitMerge,
      badgeBg: 'bg-indigo-500/15 text-indigo-400 border-indigo-500/30',
      hoverBorder: 'hover:border-indigo-500/50',
    },
    {
      href: '/pdf-converter/split',
      title: t('tool_split_title'),
      desc: t('tool_split_desc'),
      icon: Split,
      badgeBg: 'bg-amber-500/15 text-amber-400 border-amber-500/30',
      hoverBorder: 'hover:border-amber-500/50',
    },
    {
      href: '/pdf-converter/jpg-to-pdf',
      title: t('tool_jpg_to_pdf_title'),
      desc: t('tool_jpg_to_pdf_desc'),
      icon: FileImage,
      badgeBg: 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30',
      hoverBorder: 'hover:border-emerald-500/50',
    },
    {
      href: '/pdf-converter/pdf-to-jpg',
      title: t('tool_pdf_to_jpg_title'),
      desc: t('tool_pdf_to_jpg_desc'),
      icon: ImageIcon,
      badgeBg: 'bg-sky-500/15 text-sky-400 border-sky-500/30',
      hoverBorder: 'hover:border-sky-500/50',
    },
    {
      href: '/pdf-converter/protect',
      title: t('tool_protect_title'),
      desc: t('tool_protect_desc'),
      icon: Lock,
      badgeBg: 'bg-purple-500/15 text-purple-400 border-purple-500/30',
      hoverBorder: 'hover:border-purple-500/50',
    },
    {
      href: '/pdf-converter/unlock',
      title: t('tool_unlock_title'),
      desc: t('tool_unlock_desc'),
      icon: Unlock,
      badgeBg: 'bg-pink-500/15 text-pink-400 border-pink-500/30',
      hoverBorder: 'hover:border-pink-500/50',
    },
  ];

  return (
    <div className="space-y-10 sm:space-y-14">
      {/* Hero Section */}
      <section className="text-center max-w-3xl mx-auto space-y-5">
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-emerald-500/10 border border-emerald-500/25 text-emerald-300 text-xs sm:text-sm font-semibold">
          <Sparkles className="w-4 h-4 text-emerald-400" />
          <span>{t('badge_free')}</span>
        </div>

        <h1 className="text-3xl sm:text-5xl font-black text-white tracking-tight leading-tight">
          {t('hero_title')}
        </h1>

        <p className="text-sm sm:text-lg text-slate-400 max-w-2xl mx-auto leading-relaxed">
          {t('hero_subtitle')}
        </p>

        <div className="flex flex-wrap items-center justify-center gap-2.5 sm:gap-3 pt-1">
          <span className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-medium text-slate-300 bg-slate-900 px-3 py-1.5 rounded-xl border border-slate-800">
            <Clock className="w-4 h-4 text-rose-400" />
            {t('badge_privacy')}
          </span>
          <span className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-medium text-slate-300 bg-slate-900 px-3 py-1.5 rounded-xl border border-slate-800">
            <ShieldCheck className="w-4 h-4 text-emerald-400" />
            {t('badge_limit')}
          </span>
          <span className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-medium text-slate-300 bg-slate-900 px-3 py-1.5 rounded-xl border border-slate-800">
            <Sparkles className="w-4 h-4 text-indigo-400" />
            {t('badge_no_signup')}
          </span>
        </div>
      </section>

      {/* 7 PDF Tools Grid */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
        {tools.map((tool) => {
          const Icon = tool.icon;
          return (
            <Link
              key={tool.href}
              href={tool.href}
              className={`group p-6 rounded-2xl bg-slate-900/90 border border-slate-800 ${tool.hoverBorder} hover:bg-slate-900 transition-all shadow-lg flex flex-col justify-between space-y-5`}
            >
              <div className="space-y-4">
                <div
                  className={`w-12 h-12 rounded-2xl border flex items-center justify-center ${tool.badgeBg}`}
                >
                  <Icon className="w-6 h-6" />
                </div>
                <div className="space-y-1.5">
                  <h2 className="text-lg font-bold text-white group-hover:text-indigo-300 transition-colors">
                    {tool.title}
                  </h2>
                  <p className="text-xs sm:text-sm text-slate-400 leading-relaxed">{tool.desc}</p>
                </div>
              </div>

              <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-indigo-400 group-hover:text-indigo-300">
                <span>{t('open_tool')}</span>
                <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-1" />
              </div>
            </Link>
          );
        })}
      </section>
    </div>
  );
}
