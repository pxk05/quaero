import React from 'react';
import Link from 'next/link';
import { Sparkles, ArrowRight } from 'lucide-react';

interface NeuralBannerProps {
  userName: string;
}

export default function NeuralBanner({ userName }: NeuralBannerProps) {
  return (
    <div
      className="relative w-full rounded-3xl p-8 sm:p-10 text-on-primary overflow-hidden flex flex-col justify-center shadow-lg transition-all"
      style={{ background: 'linear-gradient(135deg, #4338CA 0%, #0D9488 100%)' }}
    >
      {/* Ambient Graphic Lines & Neural Nodes (contained SVG) */}
      <svg
        className="absolute right-0 top-0 h-full w-2/3 pointer-events-none opacity-20 mix-blend-screen select-none"
        fill="none"
        viewBox="0 0 600 240"
        xmlns="http://www.w3.org/2000/svg"
      >
        <path d="M120 40C200 120 280 -20 400 90C490 170 540 80 620 140" stroke="white" strokeDasharray="4 4" strokeWidth="1.5" />
        <path d="M40 180C160 80 260 210 390 120C470 60 520 180 610 100" stroke="white" strokeWidth="2" />
        <circle cx="120" cy="40" fill="white" r="5" />
        <circle cx="400" cy="90" fill="#71f8e4" r="7" />
        <circle cx="390" cy="120" fill="white" r="4" />
        <circle cx="260" cy="210" fill="#71f8e4" r="6" />
        <circle cx="540" cy="80" fill="white" r="5" />
      </svg>

      <div className="relative z-10 max-w-2xl flex flex-col items-start gap-3">
        <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-white/10 backdrop-blur-md text-xs font-semibold uppercase tracking-wider text-secondary-container">
          <Sparkles className="w-3.5 h-3.5" />
          <span>Neural Adaptive Path v3.2</span>
        </div>

        <h1 className="text-3xl sm:text-4xl font-extrabold text-surface-container-lowest tracking-tight leading-tight">
          Welcome back, {userName || 'Scholar'}!
        </h1>

        <p className="text-sm sm:text-base text-surface-container-highest max-w-xl leading-relaxed">
          Ready to boost your knowledge today? Dive into a recommended quiz or track your progress across adaptive benchmarks.
        </p>

        <Link
          href="/subjects"
          className="mt-2 inline-flex items-center gap-2 bg-surface-container-lowest text-primary-container font-semibold text-sm px-6 py-2.5 rounded-full shadow-md hover:bg-surface-container-low transition-all duration-200 group"
        >
          <span>Explore All Subjects</span>
          <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
        </Link>
      </div>
    </div>
  );
}
