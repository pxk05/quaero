import React from 'react';

export default function PythagoreanDiagram() {
  return (
    <div className="relative w-full max-w-sm rounded-2xl bg-surface-container-highest/5 border border-surface-container-highest/10 p-6 flex items-center justify-center overflow-hidden">
      {/* Grid Pattern */}
      <svg className="absolute inset-0 w-full h-full opacity-10 pointer-events-none" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <pattern id="grid-pattern" width="16" height="16" patternUnits="userSpaceOnUse">
            <path d="M 16 0 L 0 0 0 16" fill="none" stroke="currentColor" strokeWidth="0.75" className="text-outline-variant" />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill="url(#grid-pattern)" />
      </svg>

      {/* Vector Right Triangle with labels */}
      <div className="relative z-10 flex flex-col items-center justify-center py-2">
        <svg className="w-64 h-44 overflow-visible" viewBox="0 0 240 180" fill="none" xmlns="http://www.w3.org/2000/svg">
          {/* Fill glow */}
          <polygon points="50,150 200,150 50,30" className="fill-primary-container/10" />
          {/* 90 deg corner */}
          <path d="M 50,135 L 65,135 L 65,150" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.75" className="stroke-secondary-container" />
          <circle cx="57.5" cy="142.5" r="1.5" className="fill-secondary-container" />
          {/* Triangle lines */}
          <line x1="50" y1="150" x2="200" y2="150" strokeWidth="2.5" strokeLinecap="round" className="stroke-secondary" />
          <line x1="50" y1="30" x2="50" y2="150" strokeWidth="2.5" strokeLinecap="round" className="stroke-secondary" />
          <line x1="50" y1="30" x2="200" y2="150" strokeWidth="3" strokeDasharray="4 2" strokeLinecap="round" className="stroke-secondary-container" />
          {/* Vertex dots */}
          <circle cx="50" cy="150" r="3.5" className="fill-surface-container-lowest" />
          <circle cx="200" cy="150" r="3.5" className="fill-surface-container-lowest" />
          <circle cx="50" cy="30" r="3.5" className="fill-surface-container-lowest" />
          {/* Side labels */}
          <text x="32" y="95" textAnchor="middle" className="fill-surface-container-high text-sm font-serif italic">a</text>
          <text x="125" y="172" textAnchor="middle" className="fill-surface-container-high text-sm font-serif italic">b</text>
          <g transform="translate(138, 80) rotate(38.66)">
            <rect x="-14" y="-12" width="28" height="18" rx="4" className="fill-inverse-surface/90" />
            <text x="0" y="2" textAnchor="middle" className="fill-secondary-container font-bold text-sm italic font-serif">c</text>
          </g>
        </svg>
      </div>
    </div>
  );
}
