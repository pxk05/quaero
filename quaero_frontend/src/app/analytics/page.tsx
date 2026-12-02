'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useAuth } from '@/context/AuthContext';
import { api } from '@/lib/api';
import { AnalyticsData } from '@/types';
import {
  BarChart3,
  TrendingUp,
  Award,
  Clock,
  CheckCircle2,
  XCircle,
  Loader2,
  Calendar,
  Sparkles
} from 'lucide-react';

export default function AnalyticsPage() {
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();
  const [data, setData] = useState<AnalyticsData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!authLoading && !user) {
      router.push('/login');
      return;
    }

    if (user) {
      api.getAnalyticsData()
        .then((res) => {
          setData(res);
        })
        .catch((err) => console.error(err))
        .finally(() => setLoading(false));
    }
  }, [user, authLoading, router]);

  if (authLoading || loading) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center py-24 gap-4">
        <Loader2 className="w-10 h-10 animate-spin text-primary" />
        <p className="text-sm font-semibold text-on-surface-variant">Synthesizing learning analytics telemetry...</p>
      </div>
    );
  }

  return (
    <div className="w-full max-w-[1280px] mx-auto px-4 sm:px-8 py-10 flex flex-col gap-10">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-surface-container-high/60">
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-surface-container text-primary text-xs font-semibold mb-2">
            <BarChart3 className="w-3.5 h-3.5" />
            <span>Telemetry & Performance Metrics</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-on-surface tracking-tight">
            Learning Analytics
          </h1>
          <p className="text-sm text-on-surface-variant mt-1">
            Real-time tracking of student accuracy rates, speed under cognitive load, and mastery trajectory.
          </p>
        </div>
      </div>

      {/* High-level KPI Row */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="p-6 rounded-3xl bg-surface-container-lowest border border-surface-container-high/60 shadow-sm flex flex-col gap-2">
          <span className="text-xs font-bold uppercase tracking-wider text-outline">Accuracy Rate</span>
          <span className="text-3xl font-black text-secondary">
            {data?.summary.accuracy_rate || 0}%
          </span>
          <span className="text-xs text-on-surface-variant">Global performance baseline</span>
        </div>

        <div className="p-6 rounded-3xl bg-surface-container-lowest border border-surface-container-high/60 shadow-sm flex flex-col gap-2">
          <span className="text-xs font-bold uppercase tracking-wider text-outline">Quizzes Completed</span>
          <span className="text-3xl font-black text-primary">
            {data?.summary.total_quizzes || 0}
          </span>
          <span className="text-xs text-on-surface-variant">Total evaluated sessions</span>
        </div>

        <div className="p-6 rounded-3xl bg-surface-container-lowest border border-surface-container-high/60 shadow-sm flex flex-col gap-2">
          <span className="text-xs font-bold uppercase tracking-wider text-outline">Questions Solved</span>
          <span className="text-3xl font-black text-on-surface">
            {data?.summary.total_correct || 0}
          </span>
          <span className="text-xs text-on-surface-variant">Out of {data?.summary.total_questions || 0} attempted</span>
        </div>

        <div className="p-6 rounded-3xl bg-surface-container-lowest border border-surface-container-high/60 shadow-sm flex flex-col gap-2">
          <span className="text-xs font-bold uppercase tracking-wider text-outline">Learning Streak</span>
          <span className="text-3xl font-black text-primary-container">
            {user?.profile?.streak_days || 3} Days
          </span>
          <span className="text-xs text-on-surface-variant">Continuous practice</span>
        </div>
      </div>

      {/* Progress Timeline & Domain Mastery Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        
        {/* Timeline Chart (7 Cols) */}
        <section className="lg:col-span-7 bg-surface-container-lowest rounded-3xl p-6 sm:p-8 border border-surface-container-high/60 shadow-sm space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-on-surface">Score Progression</h2>
            <span className="text-xs text-outline font-semibold">Historical Benchmarks</span>
          </div>

          {data?.timeline && data.timeline.length > 0 ? (
            <div className="space-y-4">
              <div className="h-48 flex items-end gap-3 pt-6 border-b border-surface-container-high/60 pb-2">
                {data.timeline.slice(-8).map((item, idx) => {
                  const heightPct = Math.max(15, item.score);
                  return (
                    <div key={idx} className="flex-1 flex flex-col items-center gap-2 group">
                      <div className="relative w-full flex justify-center">
                        <span className="absolute -top-7 text-[11px] font-bold text-primary opacity-0 group-hover:opacity-100 transition-opacity">
                          {item.score}%
                        </span>
                        <div
                          className="w-full max-w-[36px] rounded-t-xl bg-gradient-to-t from-primary to-primary-container group-hover:from-secondary group-hover:to-secondary-fixed transition-all"
                          style={{ height: `${heightPct * 1.5}px` }}
                        />
                      </div>
                      <span className="text-[10px] font-medium text-on-surface-variant truncate max-w-[48px]">
                        {item.date}
                      </span>
                    </div>
                  );
                })}
              </div>

              <div className="space-y-3 pt-2">
                <h3 className="text-xs font-bold uppercase tracking-wider text-outline">Recent Session Logs</h3>
                {data.timeline.slice(-4).reverse().map((item, idx) => (
                  <div key={idx} className="p-3.5 rounded-2xl bg-surface-container-low flex items-center justify-between text-xs">
                    <div>
                      <p className="font-semibold text-on-surface">{item.title}</p>
                      <p className="text-on-surface-variant">{item.date} • {item.correct} correct, {item.missed} missed</p>
                    </div>
                    <span className="font-bold text-sm text-primary">{item.score}%</span>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <p className="text-sm text-on-surface-variant py-8 text-center">
              Complete quizzes to visualize your learning velocity graph.
            </p>
          )}
        </section>

        {/* Domain Distribution (5 Cols) */}
        <section className="lg:col-span-5 bg-surface-container-lowest rounded-3xl p-6 sm:p-8 border border-surface-container-high/60 shadow-sm space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-on-surface">Domain Calibration</h2>
            <span className="text-xs text-outline font-semibold">Active Benchmarks</span>
          </div>

          <div className="space-y-4">
            {data?.domains && data.domains.length > 0 ? (
              data.domains.map((d) => (
                <div key={d.domain} className="p-4 rounded-2xl bg-surface-container-low border border-surface-container-high/30 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-sm text-on-surface">{d.domain}</span>
                    <span className="text-xs font-bold text-secondary">{d.mastery}%</span>
                  </div>
                  <div className="w-full h-2 bg-surface-container rounded-full overflow-hidden">
                    <div
                      className="h-full rounded-full bg-secondary transition-all duration-700"
                      style={{ width: `${d.mastery}%` }}
                    />
                  </div>
                  <div className="flex justify-between text-[11px] text-on-surface-variant pt-1">
                    <span>{d.answered} answered</span>
                    <span className="font-semibold text-on-surface">{d.status}</span>
                  </div>
                </div>
              ))
            ) : (
              <p className="text-sm text-on-surface-variant py-8 text-center">
                No domain telemetry recorded yet.
              </p>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
