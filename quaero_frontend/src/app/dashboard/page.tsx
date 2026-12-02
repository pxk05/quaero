'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { api } from '@/lib/api';
import { DashboardData } from '@/types';
import NeuralBanner from '@/components/NeuralBanner';
import MasteryDonut from '@/components/MasteryDonut';
import SkillMasteryList from '@/components/SkillMasteryList';
import QuizCard from '@/components/QuizCard';
import AdaptiveInsightCard from '@/components/AdaptiveInsightCard';
import { Sparkles, ChevronRight, History, ArrowRight, Loader2, AlertCircle } from 'lucide-react';

export default function DashboardPage() {
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!authLoading && !user) {
      router.push('/login');
      return;
    }

    if (user) {
      api.getDashboardData()
        .then((res) => {
          setData(res);
        })
        .catch((err) => {
          setError(err.message || 'Failed to load dashboard data.');
        })
        .finally(() => setLoading(false));
    }
  }, [user, authLoading, router]);

  if (authLoading || loading) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center py-24 gap-4">
        <Loader2 className="w-10 h-10 animate-spin text-primary" />
        <p className="text-sm font-semibold text-on-surface-variant">Synthesizing adaptive benchmarks...</p>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="max-w-4xl mx-auto py-16 px-6 text-center space-y-4">
        <div className="w-12 h-12 rounded-full bg-error-container text-on-error-container mx-auto flex items-center justify-center">
          <AlertCircle className="w-6 h-6" />
        </div>
        <h2 className="text-xl font-bold text-on-surface">Unable to load dashboard</h2>
        <p className="text-sm text-on-surface-variant">{error || 'An error occurred while connecting to the backend API.'}</p>
        <button
          type="button"
          onClick={() => window.location.reload()}
          className="px-6 py-2.5 rounded-full bg-primary-container text-on-primary text-sm font-semibold"
        >
          Retry
        </button>
      </div>
    );
  }

  const primaryQuiz = data.recommended_quizzes?.[0];

  return (
    <div className="w-full max-w-[1280px] mx-auto px-4 sm:px-8 py-8 flex flex-col gap-8">
      
      {/* Welcome Banner */}
      <NeuralBanner userName={data.user.full_name || data.user.username} />

      {/* Main Grid Layout (70% / 30% split) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        
        {/* Left Column (70% -> col-span-8) */}
        <section className="lg:col-span-8 flex flex-col gap-8">
          
          {/* Section Header */}
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-2xl font-bold text-on-surface tracking-tight">Recommended for You</h2>
                <span title="Adaptive Machine Learning Curated">
                  <Sparkles className="w-5 h-5 text-primary" />
                </span>
              </div>
              <p className="text-xs sm:text-sm text-on-surface-variant mt-0.5">
                Based on your recent mastery trends and spaced repetition intervals
              </p>
            </div>
            <Link
              href="/subjects"
              className="text-xs sm:text-sm font-semibold text-primary-container hover:text-primary transition-colors flex items-center gap-1 self-start sm:self-auto"
            >
              <span>Explore all topics</span>
              <ChevronRight className="w-4 h-4" />
            </Link>
          </div>

          {/* Recommended Quizzes Grid (2 rows of 3) */}
          {data.recommended_quizzes && data.recommended_quizzes.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-5">
              {data.recommended_quizzes.map((quiz) => (
                <QuizCard key={quiz.id} quiz={quiz} />
              ))}
            </div>
          ) : (
            <div className="p-12 rounded-3xl bg-surface-container-lowest border border-surface-container-high text-center">
              <p className="text-sm text-on-surface-variant">No quizzes currently available.</p>
            </div>
          )}

          {/* Latest Adaptive Insight Panel */}
          {data.latest_recommendation && (
            <div className="space-y-3">
              <h3 className="text-lg font-bold text-on-surface">Neural Diagnostics & Recommendations</h3>
              <AdaptiveInsightCard
                insight={{
                  prediction: data.latest_recommendation.prediction,
                  confidence: data.latest_recommendation.confidence,
                  score: data.latest_recommendation.score,
                  insight: data.latest_recommendation.insight_text,
                  recommendations: data.latest_recommendation.recommendations,
                }}
              />
            </div>
          )}
        </section>

        {/* Right Column (30% -> col-span-4) */}
        <aside className="lg:col-span-4 flex flex-col gap-6">
          
          {/* Overall Mastery Card */}
          <MasteryDonut
            percentage={data.stats.overall_mastery}
            quizzesPlayed={data.stats.total_quizzes}
            avgScore={data.stats.avg_score}
          />

          {/* Skill Mastery Progress Bars */}
          <SkillMasteryList
            masteries={data.skill_masteries}
            targetPercentage={data.user.target_mastery || 90}
          />

          {/* Continue Learning Card */}
          <div className="bg-surface-container-lowest rounded-3xl p-6 shadow-sm border border-surface-container-high/60 flex flex-col gap-4 relative overflow-hidden">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <History className="w-5 h-5 text-secondary" />
                <h3 className="text-lg font-bold text-on-surface">Continue Learning</h3>
              </div>
              <span className="text-[11px] font-bold bg-secondary-container/40 text-on-secondary-container px-2.5 py-0.5 rounded-full">
                Benchmark Active
              </span>
            </div>

            <div className="bg-surface-container-low rounded-2xl p-4 flex flex-col gap-2">
              <div className="flex justify-between items-start">
                <div>
                  <h4 className="text-sm font-bold text-on-surface">
                    {primaryQuiz ? primaryQuiz.title : 'Pythagorean Theorem & Geometry'}
                  </h4>
                  <p className="text-xs text-on-surface-variant">
                    {primaryQuiz ? primaryQuiz.subject_name : 'Mathematics'} · Adaptive Telemetry
                  </p>
                </div>
                <span className="font-mono text-xs text-secondary font-bold">
                  {data.stats.overall_mastery}%
                </span>
              </div>
              <div className="w-full h-2 bg-surface-container rounded-full overflow-hidden mt-1">
                <div
                  className="h-full bg-secondary rounded-full transition-all duration-500"
                  style={{ width: `${data.stats.overall_mastery || 75}%` }}
                />
              </div>
            </div>

            <Link
              href={primaryQuiz ? `/quiz/${primaryQuiz.id}` : '/subjects'}
              className="w-full bg-secondary hover:bg-secondary-fixed-variant text-on-secondary text-sm font-semibold py-2.5 px-5 rounded-full transition-all duration-200 flex items-center justify-between shadow-sm"
            >
              <span>Resume Session</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </aside>
      </div>
    </div>
  );
}
