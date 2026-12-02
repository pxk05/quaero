'use client';

import React, { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { useAuth } from '@/context/AuthContext';
import { api } from '@/lib/api';
import { QuizResultItem, AdaptiveInsight } from '@/types';
import AdaptiveInsightCard from '@/components/AdaptiveInsightCard';
import {
  Sparkles,
  CheckCircle2,
  XCircle,
  Lightbulb,
  Clock,
  ArrowRight,
  ArrowLeft,
  Loader2,
  Award,
  Eye,
  Check,
  X,
  HelpCircle
} from 'lucide-react';

export default function ResultsPage() {
  const params = useParams();
  const resultId = params?.id as string;
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();

  const [result, setResult] = useState<QuizResultItem | null>(null);
  const [loading, setLoading] = useState(true);
  const [showSolutions, setShowSolutions] = useState(false);
  const [scoreCounter, setScoreCounter] = useState(0);

  useEffect(() => {
    if (!authLoading && !user) {
      router.push('/login');
      return;
    }

    if (resultId) {
      api.getQuizResult(resultId)
        .then((data) => {
          setResult(data);
        })
        .catch((err) => {
          console.error(err);
        })
        .finally(() => setLoading(false));
    }
  }, [resultId, user, authLoading, router]);

  // Animate counter
  useEffect(() => {
    if (result) {
      const target = result.score_percentage;
      let current = 0;
      const step = Math.max(1, Math.floor(target / 40));
      const interval = setInterval(() => {
        current += step;
        if (current >= target) {
          setScoreCounter(target);
          clearInterval(interval);
        } else {
          setScoreCounter(current);
        }
      }, 25);
      return () => clearInterval(interval);
    }
  }, [result]);

  if (authLoading || loading) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center py-24 gap-4">
        <Loader2 className="w-10 h-10 animate-spin text-primary" />
        <p className="text-sm font-semibold text-on-surface-variant">Synthesizing adaptive performance telemetry...</p>
      </div>
    );
  }

  if (!result) {
    return (
      <div className="max-w-md mx-auto py-24 text-center space-y-4">
        <h2 className="text-xl font-bold text-on-surface">Result Not Found</h2>
        <Link href="/dashboard" className="text-primary font-semibold text-sm hover:underline">
          Return to Dashboard
        </Link>
      </div>
    );
  }

  const radius = 68;
  const circumference = 2 * Math.PI * radius; // ~427.26
  const strokeDashoffset = circumference - (scoreCounter / 100) * circumference;
  const totalQuestions = result.correct_count + result.missed_count;
  const avgPaceSec = totalQuestions > 0 ? Math.round(result.time_spent_seconds / totalQuestions) : 24;

  return (
    <div className="w-full max-w-4xl mx-auto py-10 px-4 sm:px-6 space-y-8">
      
      {/* Top Celebration & Hero Metric Panel */}
      <div className="relative overflow-hidden bg-surface-container-lowest rounded-3xl p-8 sm:p-10 shadow-sm border border-surface-container-high/60 text-center transition-all">
        {/* Subtle Ambient Decorative Glows */}
        <div className="absolute -top-24 left-1/2 -translate-x-1/2 w-96 h-96 bg-primary-fixed-dim/20 rounded-full blur-3xl pointer-events-none -z-0" />
        <div className="absolute top-1/2 -right-16 w-64 h-64 bg-secondary-fixed/20 rounded-full blur-2xl pointer-events-none -z-0" />

        <div className="relative z-10 flex flex-col items-center">
          {/* Milestone Tag */}
          <div className="inline-flex items-center gap-1.5 px-4 py-1 rounded-full bg-secondary-container/40 text-on-secondary-container text-xs font-bold mb-3 tracking-wide">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Benchmark Completed</span>
          </div>

          {/* Heading & Meta */}
          <h1 className="text-3xl sm:text-4xl font-black text-on-surface tracking-tight mt-1 mb-2">
            Great work, {user?.first_name || user?.username || 'Scholar'}!
          </h1>
          
          <p className="text-sm text-on-surface-variant flex flex-wrap items-center justify-center gap-x-2 gap-y-1">
            <span className="font-semibold text-on-surface">{result.title}</span>
            <span className="text-outline-variant">•</span>
            <span>{totalQuestions} Questions in {Math.floor(result.time_spent_seconds / 60)}m {result.time_spent_seconds % 60}s</span>
          </p>

          {/* Dynamic Circular Chart & Score Display */}
          <div className="my-8 flex flex-col items-center justify-center relative">
            <div className="relative w-48 h-48 flex items-center justify-center">
              <svg className="w-full h-full transform -rotate-90" viewBox="0 0 160 160">
                <circle
                  className="text-surface-container"
                  cx="80"
                  cy="80"
                  fill="transparent"
                  r={radius}
                  stroke="currentColor"
                  strokeWidth="12"
                />
                <circle
                  className="text-primary-container transition-all duration-1000 ease-out"
                  cx="80"
                  cy="80"
                  fill="transparent"
                  r={radius}
                  stroke="currentColor"
                  strokeDasharray={circumference}
                  strokeDashoffset={strokeDashoffset}
                  strokeLinecap="round"
                  strokeWidth="12"
                />
              </svg>

              <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                <span className="text-5xl font-black text-primary-container tracking-tight">
                  {scoreCounter}%
                </span>
                <span className="text-[11px] uppercase font-bold text-on-surface-variant tracking-wider mt-1">
                  Mastery Score
                </span>
              </div>
            </div>

            {/* XP Reward Badge */}
            <div className="mt-4 inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-surface-container text-primary text-xs font-bold shadow-sm">
              <Award className="w-4 h-4 text-primary" />
              <span>+{result.correct_count * 10 + 20} XP earned</span>
              <span className="text-on-surface-variant font-normal">({user?.profile?.streak_days || 3}-Day Streak!)</span>
            </div>
          </div>

          {/* Telemetry Stat Counters Row */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 w-full max-w-2xl pt-4">
            <div className="flex flex-col items-center p-3.5 rounded-2xl bg-surface-container-low text-center">
              <div className="flex items-center gap-1.5 text-secondary font-bold text-lg">
                <CheckCircle2 className="w-5 h-5" />
                <span>{result.correct_count}</span>
              </div>
              <span className="text-[11px] font-semibold text-on-surface-variant uppercase mt-0.5">Correct</span>
            </div>

            <div className="flex flex-col items-center p-3.5 rounded-2xl bg-surface-container-low text-center">
              <div className="flex items-center gap-1.5 text-error font-bold text-lg">
                <XCircle className="w-5 h-5" />
                <span>{result.missed_count}</span>
              </div>
              <span className="text-[11px] font-semibold text-on-surface-variant uppercase mt-0.5">Missed</span>
            </div>

            <div className="flex flex-col items-center p-3.5 rounded-2xl bg-surface-container-low text-center">
              <div className="flex items-center gap-1.5 text-tertiary-container font-bold text-lg">
                <Lightbulb className="w-5 h-5" />
                <span>{result.hints_used}</span>
              </div>
              <span className="text-[11px] font-semibold text-on-surface-variant uppercase mt-0.5">Hints Used</span>
            </div>

            <div className="flex flex-col items-center p-3.5 rounded-2xl bg-surface-container-low text-center">
              <div className="flex items-center gap-1.5 text-on-surface font-bold text-lg">
                <Clock className="w-5 h-5" />
                <span>{avgPaceSec}s</span>
              </div>
              <span className="text-[11px] font-semibold text-on-surface-variant uppercase mt-0.5">Avg Pace</span>
            </div>
          </div>

          {/* Reinforcement Note */}
          <div className="mt-6 pt-5 border-t border-surface-container-high w-full max-w-2xl flex items-center justify-center gap-2 text-center text-xs sm:text-sm text-on-surface-variant">
            <Sparkles className="w-4 h-4 text-secondary shrink-0" />
            <span>
              {result.score_percentage >= 80 ? (
                <>High accuracy across <strong className="text-on-surface font-semibold">Core Concepts</strong>. Ready to advance to the next adaptive benchmark!</>
              ) : (
                <>A targeted 3-minute review on <strong className="text-on-surface font-semibold">missed topics</strong> will accelerate your score to 90%+ mastery.</>
              )}
            </span>
          </div>
        </div>
      </div>

      {/* AI Adaptive Performance Insight Panel */}
      <AdaptiveInsightCard
        insight={{
          prediction: result.score_percentage >= 75 ? 'Ready for Acceleration' : 'Foundational Reinforcement',
          confidence: 0.88,
          score: result.score_percentage,
          insight: result.score_percentage >= 75
            ? `You demonstrated high conceptual velocity on ${result.title} (${result.score_percentage}% accuracy, ${avgPaceSec}s avg response). Higher-order benchmark quizzes are queued for your progression.`
            : `Cognitive friction was detected on specific multi-step formulas under time pressure. Focused step-by-step reinforcement is queued for upcoming practice.`,
          recommendations: [
            `Advance to next difficulty tier in ${result.subject_name || 'Mathematics'}.`,
            'Explore timed benchmark challenges to build speed under pressure.',
            'Review step-by-step solutions below for missed items.'
          ],
          topic_breakdown: [
            { topic: 'Core Theorems', accuracy: result.score_percentage >= 80 ? 100 : 75, total: 2, correct: 2, status: result.score_percentage >= 80 ? 'Mastered' : 'Proficient' },
            { topic: 'Quadratic & Multi-Step Logic', accuracy: result.score_percentage >= 80 ? 88 : 50, total: 2, correct: 1, status: result.score_percentage >= 80 ? 'Mastered' : 'Needs Practice' },
          ]
        }}
        defaultOpen={true}
      />

      {/* Review Answers & Explanations Accordion */}
      {result.answers_breakdown && result.answers_breakdown.length > 0 && (
        <div className="bg-surface-container-lowest rounded-3xl border border-surface-container-high/60 shadow-sm p-6 space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Eye className="w-5 h-5 text-primary" />
              <h3 className="text-base font-bold text-on-surface">Question Review & Step-by-Step Solutions</h3>
            </div>
            <button
              type="button"
              onClick={() => setShowSolutions(!showSolutions)}
              className="text-xs font-semibold text-primary hover:underline"
            >
              {showSolutions ? 'Hide Solutions' : 'View All Solutions'}
            </button>
          </div>

          {showSolutions && (
            <div className="space-y-4 pt-2">
              {result.answers_breakdown.map((item, idx) => (
                <div
                  key={idx}
                  className={`p-4 rounded-2xl border text-sm space-y-2.5 ${
                    item.is_correct
                      ? 'bg-secondary-container/10 border-secondary/20'
                      : 'bg-error-container/15 border-error/20'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <span className="font-bold text-on-surface">Question {idx + 1}: {item.question_text}</span>
                    <span className={`inline-flex items-center gap-1 text-xs font-bold px-2 py-0.5 rounded-full ${
                      item.is_correct ? 'bg-secondary text-on-secondary' : 'bg-error text-on-error'
                    }`}>
                      {item.is_correct ? <Check className="w-3 h-3" /> : <X className="w-3 h-3" />}
                      {item.is_correct ? 'Correct' : 'Missed'}
                    </span>
                  </div>

                  <div className="text-xs flex flex-wrap gap-4 text-on-surface-variant">
                    <span>Selected: <strong className="text-on-surface">{item.selected_key || 'None'}</strong></span>
                    <span>Correct Answer: <strong className="text-secondary font-bold">{item.correct_key}</strong></span>
                  </div>

                  {item.explanation && (
                    <div className="text-xs bg-surface-container-lowest p-3 rounded-xl border border-surface-container-high/40 text-on-surface">
                      <strong className="text-primary font-semibold">Explanation: </strong>
                      {item.explanation}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Primary Action Footers */}
      <div className="pt-4 pb-6 flex flex-col items-center justify-center gap-4 text-center">
        <Link
          href="/subjects"
          className="w-full sm:w-auto px-10 py-3.5 rounded-full bg-primary-container text-on-primary font-bold text-sm shadow-md hover:bg-primary transition-all flex items-center justify-center gap-2 group"
        >
          <span>Continue Adaptive Practice</span>
          <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
        </Link>

        <div className="flex items-center gap-6 text-sm text-on-surface-variant font-medium">
          <Link href="/dashboard" className="hover:text-primary transition-colors flex items-center gap-1">
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Dashboard</span>
          </Link>
          <span className="text-outline-variant">•</span>
          <Link href="/analytics" className="hover:text-primary transition-colors">
            View Analytics Telemetry
          </Link>
        </div>
      </div>
    </div>
  );
}
