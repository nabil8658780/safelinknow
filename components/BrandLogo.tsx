'use client';

interface BrandLogoProps {
  size?: 'sm' | 'md' | 'lg';
  showWordmark?: boolean;
  subtitle?: string;
}

const SIZE_CLASSES = {
  sm: 'w-7 h-7 sm:w-8 sm:h-8',
  md: 'w-8 h-8 sm:w-10 sm:h-10',
  lg: 'w-12 h-12 sm:w-14 sm:h-14',
};

/**
 * SafeLinkNow brand logo: interlocked chain links with a verified check badge.
 */
export default function BrandLogo({
  size = 'md',
  showWordmark = true,
  subtitle,
}: BrandLogoProps) {
  return (
    <div className="inline-flex items-center gap-1.5 sm:gap-2.5 min-w-0">
      <div
        className={`${SIZE_CLASSES[size]} flex-shrink-0 rounded-xl sm:rounded-2xl shadow-lg shadow-teal-500/30 ring-1 ring-white/15 overflow-hidden`}
      >
        <svg
          viewBox="0 0 64 64"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="w-full h-full block"
          aria-hidden="true"
        >
          <defs>
            <linearGradient id="sl-bg" x1="6" y1="4" x2="60" y2="62" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#0EA5E9" />
              <stop offset="55%" stopColor="#14B8A6" />
              <stop offset="100%" stopColor="#10B981" />
            </linearGradient>
            <linearGradient id="sl-shine" x1="32" y1="0" x2="32" y2="34" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.28" />
              <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
            </linearGradient>
          </defs>
          <rect width="64" height="64" fill="url(#sl-bg)" />
          <rect width="64" height="34" fill="url(#sl-shine)" />
          <g
            transform="rotate(-45 32 32)"
            stroke="#FFFFFF"
            strokeWidth="5"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <rect x="9" y="24.5" width="27" height="15" rx="7.5" />
            <rect x="28" y="24.5" width="27" height="15" rx="7.5" />
          </g>
          <circle cx="50" cy="14" r="6.5" fill="#FFFFFF" />
          <path
            d="M46.8 14.2L49 16.4L53.2 11.8"
            stroke="#10B981"
            strokeWidth="2.4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </div>

      {showWordmark && (
        <div className="flex flex-col text-left min-w-0">
          <span className="font-extrabold text-sm sm:text-lg tracking-tight text-white leading-none truncate">
            Safe<span className="text-sky-400">Link</span>
            <span className="text-emerald-400">Now</span>
          </span>
          {subtitle && (
            <span className="hidden sm:block text-[10px] font-medium uppercase tracking-wider text-slate-400 mt-0.5 truncate">
              {subtitle}
            </span>
          )}
        </div>
      )}
    </div>
  );
}
