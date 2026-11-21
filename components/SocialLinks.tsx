import React from 'react';
import { SOCIAL_LINKS } from '@/lib/seo';

interface SocialLinksProps {
  className?: string;
  iconSize?: 'sm' | 'md' | 'lg';
  showLabels?: boolean;
}

export default function SocialLinks({
  className = '',
  iconSize = 'sm',
  showLabels = false,
}: SocialLinksProps) {
  const sizeClasses = {
    sm: 'w-7 h-7 p-1.5',
    md: 'w-9 h-9 p-2',
    lg: 'w-11 h-11 p-2.5',
  };

  const iconSizes = {
    sm: 'w-4 h-4',
    md: 'w-5 h-5',
    lg: 'w-6 h-6',
  };

  const socials = [
    {
      name: 'Facebook',
      href: SOCIAL_LINKS.facebook,
      color: 'hover:text-[#1877F2] hover:border-[#1877F2]/40 hover:bg-[#1877F2]/10',
      icon: (
        <svg
          className={iconSizes[iconSize]}
          fill="currentColor"
          viewBox="0 0 24 24"
          aria-hidden="true"
        >
          <path
            fillRule="evenodd"
            d="M22 12c0-5.523-4.477-10-10-10S2 6.477 2 12c0 4.991 3.657 9.128 8.438 9.878v-6.987h-2.54V12h2.54V9.797c0-2.506 1.492-3.89 3.777-3.89 1.094 0 2.238.195 2.238.195v2.46h-1.26c-1.243 0-1.63.771-1.63 1.562V12h2.773l-.443 2.89h-2.33v6.988C18.343 21.128 22 16.991 22 12z"
            clipRule="evenodd"
          />
        </svg>
      ),
    },
    {
      name: 'X (Twitter)',
      href: SOCIAL_LINKS.twitter,
      color: 'hover:text-white hover:border-slate-500 hover:bg-slate-800',
      icon: (
        <svg
          className={iconSizes[iconSize]}
          fill="currentColor"
          viewBox="0 0 24 24"
          aria-hidden="true"
        >
          <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
        </svg>
      ),
    },
    {
      name: 'TikTok',
      href: SOCIAL_LINKS.tiktok,
      color: 'hover:text-[#EE1D52] hover:border-[#EE1D52]/40 hover:bg-[#EE1D52]/10',
      icon: (
        <svg
          className={iconSizes[iconSize]}
          fill="currentColor"
          viewBox="0 0 24 24"
          aria-hidden="true"
        >
          <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-5.2 1.74 2.89 2.89 0 0 1 2.31-4.64 2.93 2.93 0 0 1 .88.13V9.4a6.84 6.84 0 0 0-1-.05A6.33 6.33 0 0 0 5 20.1a6.34 6.34 0 0 0 10.86-4.43v-7a8.16 8.16 0 0 0 4.77 1.52v-3.4a4.85 4.85 0 0 1-1.04-.1z" />
        </svg>
      ),
    },
  ];

  return (
    <div className={`flex items-center gap-2 ${className}`}>
      {socials.map((item) => (
        <a
          key={item.name}
          href={item.href}
          target="_blank"
          rel="noopener noreferrer"
          title={`Follow SafeLink on ${item.name}`}
          aria-label={item.name}
          className={`inline-flex items-center justify-center rounded-xl bg-slate-900 border border-slate-800 text-slate-400 transition-all duration-200 ${sizeClasses[iconSize]} ${item.color} ${
            showLabels ? 'gap-2 px-3.5 w-auto' : ''
          }`}
        >
          {item.icon}
          {showLabels && (
            <span className="text-xs font-semibold text-slate-200">{item.name}</span>
          )}
        </a>
      ))}
    </div>
  );
}
