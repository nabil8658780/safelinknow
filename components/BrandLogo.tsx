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
 * Custom SafeLink vector shield-and-link brand logo.
 */
export default function BrandLogo({
  size = 'md',
  showWordmark = true,
  subtitle,
}: BrandLogoProps) {
  return (
    <div className="inline-flex items-center gap-1.5 sm:gap-2.5 min-w-0">
      <div
        className={`${SIZE_CLASSES[size]} rounded-xl sm:rounded-2xl bg-gradient-to-br from-indigo-600 via-indigo-500 to-violet-600 p-1.5 flex items-center justify-center shadow-lg shadow-indigo-600/30 ring-1 ring-white/15 flex-shrink-0`}
      >
        <svg
          viewBox="0 0 64 64"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="w-full h-full"
          aria-hidden="true"
        >
          <path
            d="M32 8L14 16V30.5C14 42.2 21.7 52.8 32 56C42.3 52.8 50 42.2 50 30.5V16L32 8Z"
            stroke="#FFFFFF"
            strokeWidth="4"
            strokeLinejoin="round"
            fill="rgba(255,255,255,0.12)"
          />
          <path
            d="M27 37L37 27M24.5 31L22 33.5C20 35.5 20 38.7 22 40.7C24 42.7 27.2 42.7 29.2 40.7L31.7 38.2M39.5 33L42 30.5C44 28.5 44 25.3 42 23.3C40 21.3 36.8 21.3 34.8 23.3L32.3 25.8"
            stroke="#34D399"
            strokeWidth="3.6"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </div>

      {showWordmark && (
        <div className="flex flex-col text-left min-w-0">
          <span className="font-extrabold text-sm sm:text-lg tracking-tight text-white leading-none truncate">
            Safe<span className="text-indigo-400">Link</span><span className="text-emerald-400">Now</span>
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

