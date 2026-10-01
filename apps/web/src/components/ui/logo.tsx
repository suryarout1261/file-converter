'use client';

import Link from 'next/link';

interface LogoProps {
  className?: string;
  iconOnly?: boolean;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  href?: string;
}

export function LogoIcon({ size = 'md', className = '' }: { size?: 'sm' | 'md' | 'lg' | 'xl'; className?: string }) {
  const sizeMap = {
    sm: 'w-7 h-7',
    md: 'w-9 h-9',
    lg: 'w-11 h-11',
    xl: 'w-14 h-14',
  };

  return (
    <div className={`relative shrink-0 flex items-center justify-center ${sizeMap[size]} ${className}`}>
      <svg
        viewBox="0 0 100 100"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="w-full h-full drop-shadow-sm transition-transform group-hover:scale-105 duration-200"
      >
        <defs>
          {/* Front document gradient */}
          <linearGradient id="frontDocGrad" x1="10" y1="10" x2="70" y2="80" gradientUnits="userSpaceOnUse">
            <stop stopColor="#007BFF" />
            <stop offset="1" stopColor="#0056D2" />
          </linearGradient>

          {/* Front document fold corner */}
          <linearGradient id="frontFoldGrad" x1="45" y1="10" x2="65" y2="30" gradientUnits="userSpaceOnUse">
            <stop stopColor="#60A5FA" />
            <stop offset="1" stopColor="#0056D2" />
          </linearGradient>

          {/* Back document gradient */}
          <linearGradient id="backDocGrad" x1="35" y1="20" x2="90" y2="90" gradientUnits="userSpaceOnUse">
            <stop stopColor="#BFDBFE" stopOpacity="0.85" />
            <stop offset="1" stopColor="#93C5FD" stopOpacity="0.65" />
          </linearGradient>

          {/* Back document fold corner */}
          <linearGradient id="backFoldGrad" x1="70" y1="20" x2="90" y2="40" gradientUnits="userSpaceOnUse">
            <stop stopColor="#DBEAFE" />
            <stop offset="1" stopColor="#60A5FA" />
          </linearGradient>

          <filter id="docShadow" x="0" y="0" width="100" height="100" filterUnits="userSpaceOnUse">
            <feDropShadow dx="1" dy="2" stdDeviation="2" floodColor="#003B94" floodOpacity="0.25" />
          </filter>
        </defs>

        {/* Back Document (translucent light blue) */}
        <g opacity="0.9">
          <path
            d="M36 24C36 20.6863 38.6863 18 42 18H72L90 36V80C90 83.3137 87.3137 86 84 86H42C38.6863 86 36 83.3137 36 80V24Z"
            fill="url(#backDocGrad)"
          />
          {/* Back Fold */}
          <path
            d="M72 18V32C72 34.2091 73.7909 36 76 36H90L72 18Z"
            fill="url(#backFoldGrad)"
          />
        </g>

        {/* Front Document (primary vivid blue) */}
        <g filter="url(#docShadow)">
          <path
            d="M10 16C10 12.6863 12.6863 10 16 10H46L64 28V72C64 75.3137 61.3137 78 58 78H16C12.6863 78 10 75.3137 10 72V16Z"
            fill="url(#frontDocGrad)"
          />
          {/* Front Fold */}
          <path
            d="M46 10V24C46 26.2091 47.7909 28 50 28H64L46 10Z"
            fill="url(#frontFoldGrad)"
          />

          {/* Sync / Exchange Arrows inside front document */}
          {/* Top arrow pointing right-up */}
          <path
            d="M23 46C23 37.7157 29.7157 31 38 31H45M45 31L39 25M45 31L39 37"
            stroke="#FFFFFF"
            strokeWidth="5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          {/* Bottom arrow pointing left-down */}
          <path
            d="M51 42C51 50.2843 44.2843 57 36 57H29M29 57L35 63M29 57L35 51"
            stroke="#FFFFFF"
            strokeWidth="5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </g>
      </svg>
    </div>
  );
}

export function Logo({ className = '', iconOnly = false, size = 'md', href = '/' }: LogoProps) {
  const textSizes = {
    sm: 'text-lg',
    md: 'text-xl',
    lg: 'text-2xl',
    xl: 'text-3xl',
  };

  const content = (
    <div className={`flex items-center gap-2.5 sm:gap-3 group select-none ${className}`}>
      <LogoIcon size={size} />

      {!iconOnly && (
        <div className="flex items-baseline tracking-tight font-display font-black leading-none">
          <span className={`${textSizes[size]} text-slate-900 dark:text-white transition-colors`}>
            file<span className="text-slate-900 dark:text-white">2</span>file
          </span>
          <span className={`${textSizes[size]} text-[#007BFF] dark:text-[#38BDF8] ml-0.5 font-black transition-colors`}>
            365
          </span>
        </div>
      )}
    </div>
  );

  if (href) {
    return (
      <Link href={href} className="inline-flex items-center focus:outline-none" aria-label="file2file365 home">
        {content}
      </Link>
    );
  }

  return content;
}
