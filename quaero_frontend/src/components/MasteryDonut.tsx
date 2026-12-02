'use client';

import React, { useEffect, useState } from 'react';
import { Sparkles, BarChart2 } from 'lucide-react';

interface MasteryDonutProps {
  percentage: number;
  quizzesPlayed: number;
  avgScore: number;
}

export default function MasteryDonut({ percentage = 0, quizzesPlayed = 0, avgScore = 0 }: MasteryDonutProps) {
  const [animatedPercent, setAnimatedPercent] = useState(0);

  useEffect(() => {
    const timer = setTimeout(() => {
      setAnimatedPercent(percentage);
    }, 150);
    return () => clearTimeout(timer);
  }, [percentage]);

  const radius = 50;
  const circumference = 2 * Math.PI * radius; // ~314.16
  const strokeDashoffset = circumference - (animatedPercent / 100) * circumference;

  return (
    <div className="bg-surface-container-lowest rounded-3xl p-6 shadow-sm border border-surface-container-high/60 flex flex-col items-center text-center">
      <div className="w-full flex items-center justify-between mb-2">
        <div className="text-left">
          <h3 className="text-lg font-bold text-on-surface">Overall Mastery</h3>
          <p className="text-xs text-on-surface-variant">Your learning progress across subjects</p>
        </div>
        <div className="w-8 h-8 rounded-full bg-surface-container flex items-center justify-center text-primary-container">
          <BarChart2 className="w-4 h-4" />
        </div>
      </div>

      {/* SVG Donut */}
      <div className="relative w-44 h-44 my-3 flex items-center justify-center">
        <svg className="w-full h-full -rotate-90 transform" viewBox="0 0 120 120">
          <circle
            className="text-surface-container"
            cx="60"
            cy="60"
            fill="none"
            r={radius}
            stroke="currentColor"
            strokeWidth="11"
          />
          <circle
            cx="60"
            cy="60"
            fill="none"
            r={radius}
            stroke="url(#masteryGradient)"
            strokeDasharray={circumference}
            strokeDashoffset={strokeDashoffset}
            strokeLinecap="round"
            strokeWidth="11"
            className="transition-all duration-1000 ease-out"
          />
          <defs>
            <linearGradient id="masteryGradient" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#4338CA" />
              <stop offset="100%" stopColor="#006b5f" />
            </linearGradient>
          </defs>
        </svg>

        <div className="absolute flex flex-col items-center justify-center">
          <span className="text-4xl font-extrabold text-on-surface tracking-tight">
            {percentage}%
          </span>
          <span className="text-[10px] uppercase font-bold text-outline tracking-wider -mt-0.5">
            Mastery
          </span>
        </div>
      </div>

      {/* Quick stats */}
      <div className="w-full grid grid-cols-2 gap-3 mt-2 bg-surface-container-low rounded-2xl p-3">
        <div className="flex flex-col items-center">
          <span className="text-xl font-bold text-primary">{quizzesPlayed}</span>
          <span className="text-xs text-on-surface-variant font-medium">Quizzes Played</span>
        </div>
        <div className="flex flex-col items-center border-l border-surface-container-high/40">
          <span className="text-xl font-bold text-secondary">{avgScore}%</span>
          <span className="text-xs text-on-surface-variant font-medium">Avg. Score</span>
        </div>
      </div>
    </div>
  );
}
