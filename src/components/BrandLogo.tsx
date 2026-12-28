import React, { useId } from "react";

export function BrandLogo({ size = 44, className = "" }: { size?: number; className?: string }) {
  const uid = useId().replace(/:/g, "");
  const cover = `oq-cover-${uid}`, page = `oq-page-${uid}`, check = `oq-check-${uid}`, ring = `oq-ring-${uid}`, shadow = `oq-shadow-${uid}`, gloss = `oq-gloss-${uid}`;
  return (
    <span className={`brand-logo inline-flex shrink-0 items-center justify-center ${className}`} style={{ width: size, height: size }} aria-hidden="true">
      <svg viewBox="0 0 100 100" width="100%" height="100%" role="img" focusable="false">
        <defs>
          <linearGradient id={cover} x1="0" y1="0" x2="1" y2="1"><stop stopColor="#ecfeff"/><stop offset=".2" stopColor="#22d3ee"/><stop offset=".55" stopColor="#2563eb"/><stop offset="1" stopColor="#071b4a"/></linearGradient>
          <linearGradient id={page} x1="0" y1="0" x2=".8" y2="1"><stop stopColor="#fff"/><stop offset=".45" stopColor="#e0f2fe"/><stop offset="1" stopColor="#7dd3fc"/></linearGradient>
          <linearGradient id={check} x1="0" y1="0" x2="1" y2="1"><stop stopColor="#fff"/><stop offset=".35" stopColor="#a5f3fc"/><stop offset="1" stopColor="#0284c7"/></linearGradient>
          <linearGradient id={ring} x1="0" y1="0" x2="1" y2="1"><stop stopColor="#a5f3fc"/><stop offset=".42" stopColor="#2563eb"/><stop offset="1" stopColor="#082f49"/></linearGradient>
          <linearGradient id={gloss} x1="0" y1="0" x2="0" y2="1"><stop stopColor="#fff" stopOpacity=".72"/><stop offset=".42" stopColor="#fff" stopOpacity=".08"/><stop offset="1" stopColor="#fff" stopOpacity="0"/></linearGradient>
          <filter id={shadow} x="-35%" y="-35%" width="180%" height="190%"><feGaussianBlur in="SourceAlpha" stdDeviation="3.5"/><feOffset dy="4"/><feComponentTransfer><feFuncA type="linear" slope=".55"/></feComponentTransfer><feMerge><feMergeNode/><feMergeNode in="SourceGraphic"/></feMerge></filter>
        </defs>
        <ellipse cx="50" cy="84" rx="34" ry="6" fill="#020617" opacity=".55"/>
        <g filter={`url(#${shadow})`}>
          <path d="M14 23C26 12 39 14 50 23c11-9 24-11 36 0v51c-13-8-25-7-36 3-11-10-23-11-36-3z" fill={`url(#${ring})`} stroke="#a5f3fc" strokeWidth="2.4"/>
          <path d="M19 27c10-7 20-6 29 2v39c-9-7-19-8-29-2z" fill={`url(#${page})`} stroke="#f0f9ff" strokeWidth="1.6"/>
          <path d="M81 27c-10-7-20-6-29 2v39c9-7 19-8 29-2z" fill={`url(#${page})`} stroke="#f0f9ff" strokeWidth="1.6"/>
          <path d="M50 29v39" stroke="#075985" strokeWidth="2.2" opacity=".7"/>
          <path d="M27 38l14 3M27 46l14 3M59 41l14-3M59 49l14-3" stroke="#38bdf8" strokeWidth="2.2" strokeLinecap="round" opacity=".75"/>
          <path d="M30 27l12 12 29-28" fill="none" stroke="#082f49" strokeWidth="13" strokeLinecap="round" strokeLinejoin="round" opacity=".85" transform="translate(0 5)"/>
          <path d="M30 25l12 12 29-28" fill="none" stroke={`url(#${check})`} strokeWidth="9" strokeLinecap="round" strokeLinejoin="round"/>
          <path d="M17 26c9-8 20-8 31 0 11-8 22-8 35 0v10c-13-7-24-6-35 2-11-8-22-9-31-2z" fill={`url(#${gloss})`} opacity=".55"/>
          <path d="M16 74c11-6 23-5 34 3 11-8 23-9 34-3" fill="none" stroke="#a5f3fc" strokeWidth="2.4" opacity=".95"/>
        </g>
      </svg>
    </span>
  );
}
