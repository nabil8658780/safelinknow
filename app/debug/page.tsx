'use client';

import React, { useState } from 'react';
import Link from 'next/link';

export default function DebugPage() {
  const [inputCode, setInputCode] = useState('');
  const [copiedIndex, setCopiedIndex] = useState<number | null>(null);

  // Normalize code: accept full URL or standalone code
  const cleanCode = inputCode.trim().replace(/^https?:\/\/[^\/]+\/(s\/)?/, '').replace(/^\/+/, '');
  const targetCode = cleanCode || 'sample-code';
  const targetUrl = `https://safelinknow.xyz/s/${targetCode}`;

  const fbDebuggerUrl = `https://developers.facebook.com/tools/debug/?q=${encodeURIComponent(targetUrl)}`;

  const commands = [
    {
      title: '1. Scrape & Invalidate Facebook Cache (Graph API)',
      desc: 'Forces Facebook crawlers to immediately discard stale preview cache and re-fetch your latest branded OG tags.',
      cmd: `curl -X POST "https://graph.facebook.com/?id=${targetUrl}&scrape=true"`,
    },
    {
      title: '2. Simulate Facebook Crawler (Test Static OG Output)',
      desc: 'Simulates the facebookexternalhit crawler to verify HTTP 200, clean meta tags, and zero client-side scripts.',
      cmd: `curl -i -A "facebookexternalhit/1.1 (+http://www.facebook.com/externalhit_uatext.html)" "${targetUrl}"`,
    },
    {
      title: '3. Simulate Twitterbot Crawler',
      desc: 'Tests Twitter crawler detection and static OpenGraph / Twitter card response.',
      cmd: `curl -i -A "Twitterbot/1.0" "${targetUrl}"`,
    },
    {
      title: '4. Simulate TelegramBot Crawler',
      desc: 'Tests Telegram link preview fetching.',
      cmd: `curl -i -A "TelegramBot (like TwitterBot)" "${targetUrl}"`,
    },
    {
      title: '5. Verify HTTP Headers & X-Robots-Tag',
      desc: 'Confirms X-Robots-Tag: noindex, nofollow and Cache-Control: no-store are returned.',
      cmd: `curl -I "${targetUrl}"`,
    },
  ];

  const handleCopy = (text: string, index: number) => {
    navigator.clipboard.writeText(text);
    setCopiedIndex(index);
    setTimeout(() => setCopiedIndex(null), 2000);
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto">
        <div className="flex items-center justify-between mb-8 pb-4 border-b border-slate-800">
          <Link href="/" className="text-xl font-bold tracking-tight text-white hover:text-indigo-400 flex items-center gap-2">
            <span className="w-8 h-8 rounded-lg bg-indigo-600 flex items-center justify-center font-black text-sm">SL</span>
            SafeLink Debugger
          </Link>
          <Link href="/" className="text-sm font-medium text-slate-400 hover:text-white transition">
            &larr; Back to Home
          </Link>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 sm:p-8 shadow-2xl mb-8">
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white mb-2">
            Social Crawler &amp; Facebook Debugger
          </h1>
          <p className="text-slate-400 text-sm sm:text-base mb-6 leading-relaxed">
            Test and refresh OpenGraph caching for your shortened links across Facebook, Twitter, and Telegram.
            Ensure links avoid ban filters by serving clean, branded, static gateway metadata without meta-refresh.
          </p>

          <div className="space-y-4">
            <label htmlFor="link-code" className="block text-sm font-semibold text-slate-300">
              Paste Link Code or Short URL:
            </label>
            <div className="flex flex-col sm:flex-row gap-3">
              <input
                id="link-code"
                type="text"
                value={inputCode}
                onChange={(e) => setInputCode(e.target.value)}
                placeholder="e.g. 7-char code or https://safelinknow.xyz/s/abc1234"
                className="flex-1 bg-slate-950 border border-slate-700 rounded-xl px-4 py-3 text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 text-sm font-mono"
              />
              <a
                href={fbDebuggerUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center px-6 py-3 bg-blue-600 hover:bg-blue-500 text-white font-semibold rounded-xl text-sm transition shadow-lg shadow-blue-600/20 whitespace-nowrap"
              >
                Open Facebook Debugger &rarr;
              </a>
            </div>
            <p className="text-xs text-slate-500">
              Target URL to inspect:{' '}
              <span className="text-indigo-400 font-mono font-medium">{targetUrl}</span>
            </p>
          </div>
        </div>

        <div className="space-y-6">
          <h2 className="text-xl font-bold text-white flex items-center gap-2">
            <span>Copy-Ready Terminal Commands</span>
            <span className="text-xs font-normal text-slate-400 bg-slate-800 px-2 py-0.5 rounded-full">
              Bash / PowerShell / zsh
            </span>
          </h2>

          {commands.map((item, idx) => (
            <div key={idx} className="bg-slate-900/80 border border-slate-800 rounded-xl p-5 hover:border-slate-700 transition">
              <div className="flex items-start justify-between gap-4 mb-2">
                <div>
                  <h3 className="text-base font-semibold text-slate-200">{item.title}</h3>
                  <p className="text-xs text-slate-400 mt-1">{item.desc}</p>
                </div>
                <button
                  onClick={() => handleCopy(item.cmd, idx)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition shrink-0 ${
                    copiedIndex === idx
                      ? 'bg-emerald-600 text-white'
                      : 'bg-slate-800 text-slate-300 hover:bg-slate-700 hover:text-white'
                  }`}
                >
                  {copiedIndex === idx ? 'Copied!' : 'Copy Command'}
                </button>
              </div>
              <div className="mt-3 bg-slate-950 rounded-lg p-3 border border-slate-800/80 overflow-x-auto">
                <code className="text-xs sm:text-sm font-mono text-emerald-400 whitespace-pre">
                  {item.cmd}
                </code>
              </div>
            </div>
          ))}
        </div>

        <div className="mt-10 p-6 bg-indigo-950/30 border border-indigo-900/50 rounded-2xl">
          <h3 className="text-sm font-bold text-indigo-300 uppercase tracking-wider mb-2">
            Why Facebook Caches Links
          </h3>
          <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
            Facebook scrapers store OpenGraph metadata on the first share. If destination URLs redirect dynamically via client JavaScript or meta-refresh tags, Facebook may categorize the URL as cloaking or suspicious. SafeLink resolves this by presenting an authoritative 200 OK static branded OpenGraph snapshot directly to verified crawlers.
          </p>
        </div>
      </div>
    </div>
  );
}
