import React from "react";

export function BrandLogo({ size = 44, className = "" }: { size?: number; className?: string }) {
  return (
    <span className={`brand-logo inline-flex shrink-0 items-center justify-center ${className}`} style={{ width: size, height: size }} aria-hidden="true">
      <svg viewBox="0 0 100 100" width="100%" height="100%" role="img">
        <defs>
          <linearGradient id="oq-cover" x1="0" y1="0" x2="1" y2="1"><stop stopColor="#a5f3fc"/><stop offset=".34" stopColor="#22d3ee"/><stop offset=".72" stopColor="#2563eb"/><stop offset="1" stopColor="#0b1c54"/></linearGradient>
          <linearGradient id="oq-page" x1="0" y1="0" x2=".8" y2="1"><stop stopColor="#fff"/><stop offset=".55" stopColor="#dbeafe"/><stop offset="1" stopColor="#7dd3fc"/></linearGradient>
          <linearGradient id="oq-check" x1="0" y1="0" x2="1" y2="1"><stop stopColor="#ecfeff"/><stop offset=".4" stopColor="#67e8f9"/><stop offset="1" stopColor="#0284c7"/></linearGradient>
          <linearGradient id="oq-ring" x1="0" y1="0" x2="1" y2="1"><stop stopColor="#67e8f9"/><stop offset=".5" stopColor="#2563eb"/><stop offset="1" stopColor="#0e7490"/></linearGradient>
          <filter id="oq-shadow" x="-30%" y="-30%" width="160%" height="170%"><feGaussianBlur in="SourceAlpha" stdDeviation="3"/><feOffset dy="4"/><feComponentTransfer><feFuncA type="linear" slope=".55"/></feComponentTransfer><feMerge><feMergeNode/><feMergeNode in="SourceGraphic"/></feMerge></filter>
        </defs>
        <ellipse cx="50" cy="82" rx="36" ry="7" fill="#020617" opacity=".5"/>
        <path d="M15 24C26 13 39 13 50 23c11-10 24-10 35 1v48c-12-8-24-7-35 3-11-10-23-11-35-3z" fill="url(#oq-ring)" stroke="#a5f3fc" strokeWidth="2" filter="url(#oq-shadow)"/>
        <path d="M19 27c10-7 20-6 29 2v39c-9-7-19-8-29-2z" fill="url(#oq-page)" stroke="#e0f2fe" strokeWidth="1.5"/>
        <path d="M81 27c-10-7-20-6-29 2v39c9-7 19-8 29-2z" fill="url(#oq-page)" stroke="#e0f2fe" strokeWidth="1.5"/>
        <path d="M50 29v39" stroke="#0c4a6e" strokeWidth="2" opacity=".7"/>
        <path d="M28 38l13 3M28 46l13 3M59 41l13-3M59 49l13-3" stroke="#38bdf8" strokeWidth="2" strokeLinecap="round" opacity=".65"/>
        <path d="M30 20l12 12 29-28" fill="none" stroke="#082f49" strokeWidth="12" strokeLinecap="round" strokeLinejoin="round" opacity=".8" transform="translate(0 9)"/>
        <path d="M30 26l12 12 29-28" fill="none" stroke="url(#oq-check)" strokeWidth="9" strokeLinecap="round" strokeLinejoin="round" filter="url(#oq-shadow)"/>
        <path d="M16 74c11-6 23-5 34 3 11-8 23-9 34-3" fill="none" stroke="#67e8f9" strokeWidth="2" opacity=".9"/>
      </svg>
    </span>
  );
}
