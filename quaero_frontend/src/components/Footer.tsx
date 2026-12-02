import React from 'react';
import Link from 'next/link';

export default function Footer() {
  return (
    <footer className="w-full bg-surface-container-lowest border-t border-surface-container-high py-10 mt-auto">
      <div className="max-w-[1280px] mx-auto px-6 sm:px-8 flex flex-col md:flex-row items-center justify-between gap-6">
        <div className="flex items-center gap-3">
          <svg className="h-6 w-auto" viewBox="0 0 160 40" fill="none" xmlns="http://www.w3.org/2000/svg">
            <rect x="2" y="4" width="32" height="32" rx="10" fill="#4338CA"/>
            <path d="M12 14C12 12.8954 12.8954 12 14 12H22C23.1046 12 24 12.8954 24 14V17C24 19.5 22 21 18 21V25" stroke="#FFFFFF" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"/>
            <circle cx="18" cy="28.5" r="1.5" fill="#14B8A6"/>
            <path d="M22 24L26 28" stroke="#14B8A6" strokeWidth="2.5" strokeLinecap="round"/>
            <text x="44" y="27" fontFamily="Inter, sans-serif" fontSize="22" fontWeight="800" fill="#4338CA" letterSpacing="-0.5">Quaero</text>
          </svg>
          <span className="text-xs text-on-surface-variant ml-2 border-l border-surface-container-high pl-3">
            Adaptive learning precision engine.
          </span>
        </div>

        <div className="flex items-center gap-6 text-sm text-on-surface-variant font-medium">
          <Link href="/subjects" className="hover:text-primary transition-colors">Catalog</Link>
          <Link href="/about" className="hover:text-primary transition-colors">Methodology</Link>
          <Link href="/analytics" className="hover:text-primary transition-colors">Telemetry</Link>
        </div>

        <div className="text-xs text-outline">
          © 2026 Quaero Inc. All rights reserved.
        </div>
      </div>
    </footer>
  );
}
