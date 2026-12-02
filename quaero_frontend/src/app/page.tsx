'use client';

import React from 'react';
import Link from 'next/link';
import { useAuth } from '@/context/AuthContext';
import { ArrowRight, Sparkles, Brain, Target, Award, CheckCircle2, ChevronRight, Zap, ShieldCheck } from 'lucide-react';

export default function LandingPage() {
  const { user } = useAuth();

  return (
    <div className="flex flex-col w-full">
      {/* Hero Section */}
      <section className="relative overflow-hidden pt-12 pb-20 md:pt-20 md:pb-28 px-6 lg:px-8 border-b border-surface-container-high/60 bg-gradient-to-b from-surface to-surface-container-lowest">
        <div className="max-w-5xl mx-auto flex flex-col items-center text-center">
          
          {/* Version badge */}
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-surface-container text-primary font-semibold text-xs tracking-wide shadow-sm mb-8 animate-in fade-in slide-in-from-bottom-3 duration-300">
            <Sparkles className="w-4 h-4 text-primary" />
            <span>Next-Generation Adaptive Learning Engine v3.2</span>
          </div>

          {/* Headline */}
          <h1 className="text-4xl sm:text-6xl font-extrabold text-on-surface tracking-tight leading-[1.15] max-w-4xl">
            Precision Knowledge Tracing Powered by <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary-container to-secondary">Machine Learning</span>
          </h1>

          {/* Subtitle */}
          <p className="mt-6 text-lg sm:text-xl text-on-surface-variant max-w-2xl leading-relaxed">
            Quaero calculates real-time cognitive velocity, pinpoints conceptual friction across STEM benchmarks, and adapts question difficulty dynamically.
          </p>

          {/* CTA Buttons */}
          <div className="mt-10 flex flex-col sm:flex-row items-center gap-4 w-full sm:w-auto">
            {user ? (
              <Link
                href="/dashboard"
                className="w-full sm:w-auto px-8 py-4 rounded-full bg-primary-container hover:bg-primary text-on-primary font-bold text-base shadow-lg transition-all flex items-center justify-center gap-2 group"
              >
                <span>Enter Dashboard</span>
                <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
              </Link>
            ) : (
              <>
                <Link
                  href="/register"
                  className="w-full sm:w-auto px-8 py-4 rounded-full bg-primary-container hover:bg-primary text-on-primary font-bold text-base shadow-lg transition-all flex items-center justify-center gap-2 group"
                >
                  <span>Start Learning for Free</span>
                  <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                </Link>
                <Link
                  href="/login"
                  className="w-full sm:w-auto px-8 py-4 rounded-full bg-surface-container hover:bg-surface-container-high text-on-surface font-bold text-base transition-colors"
                >
                  Student Sign In
                </Link>
              </>
            )}
          </div>

          {/* Key telemetry pills */}
          <div className="mt-12 flex flex-wrap items-center justify-center gap-6 text-xs text-on-surface-variant font-medium">
            <span className="flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4 text-secondary" />
              Pre-trained XGBoost Model
            </span>
            <span className="flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4 text-secondary" />
              11 Dynamic Extracted Features
            </span>
            <span className="flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4 text-secondary" />
              Zero Client-Side Guesswork
            </span>
          </div>
        </div>
      </section>

      {/* Feature Highlights Grid */}
      <section className="py-20 px-6 lg:px-8 max-w-[1280px] mx-auto w-full">
        <div className="text-center max-w-2xl mx-auto mb-16">
          <h2 className="text-3xl font-bold text-on-surface tracking-tight">
            How Quaero Optimizes Your Academic Trajectory
          </h2>
          <p className="mt-3 text-sm sm:text-base text-on-surface-variant">
            Moving beyond static multiple-choice tests with real-time probabilistic student modeling.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {/* Card 1 */}
          <div className="p-8 rounded-3xl bg-surface-container-lowest border border-surface-container-high/60 shadow-sm flex flex-col gap-4">
            <div className="w-12 h-12 rounded-2xl bg-surface-container flex items-center justify-center text-primary">
              <Brain className="w-6 h-6" />
            </div>
            <h3 className="text-xl font-bold text-on-surface">11-Feature Knowledge Tracing</h3>
            <p className="text-sm text-on-surface-variant leading-relaxed">
              Calculates prior interactions, response latencies, hint frequency, and domain-specific historical accuracy to grade cognitive friction.
            </p>
          </div>

          {/* Card 2 */}
          <div className="p-8 rounded-3xl bg-surface-container-lowest border border-surface-container-high/60 shadow-sm flex flex-col gap-4">
            <div className="w-12 h-12 rounded-2xl bg-surface-container flex items-center justify-center text-secondary">
              <Target className="w-6 h-6" />
            </div>
            <h3 className="text-xl font-bold text-on-surface">Adaptive Difficulty Tuning</h3>
            <p className="text-sm text-on-surface-variant leading-relaxed">
              Dynamically routes you to foundational reinforcement or accelerated problem sets based on real-time classification.
            </p>
          </div>

          {/* Card 3 */}
          <div className="p-8 rounded-3xl bg-surface-container-lowest border border-surface-container-high/60 shadow-sm flex flex-col gap-4">
            <div className="w-12 h-12 rounded-2xl bg-surface-container flex items-center justify-center text-primary-container">
              <Award className="w-6 h-6" />
            </div>
            <h3 className="text-xl font-bold text-on-surface">Targeted Concept Recommendations</h3>
            <p className="text-sm text-on-surface-variant leading-relaxed">
              Receive structured, actionable feedback identifying exact subtopics for 3-minute review intervals before your next benchmark.
            </p>
          </div>
        </div>
      </section>

      {/* Interactive Teaser Banner */}
      <section className="bg-inverse-surface text-inverse-on-surface py-16 px-6 lg:px-8">
        <div className="max-w-4xl mx-auto flex flex-col md:flex-row items-center justify-between gap-8">
          <div className="space-y-3 text-center md:text-left">
            <span className="text-xs uppercase font-bold tracking-widest text-secondary-fixed">Ready to test your mastery?</span>
            <h3 className="text-2xl sm:text-3xl font-extrabold text-surface-container-lowest">
              Try the Pythagorean & Geometry Benchmark
            </h3>
            <p className="text-sm text-outline-variant max-w-lg">
              Experience the full neural adaptive session runner with live time-tracking and immediate ML analysis.
            </p>
          </div>

          <Link
            href="/register"
            className="px-8 py-3.5 rounded-full bg-secondary text-surface-container-lowest font-bold text-sm hover:bg-secondary-fixed-dim transition-all shadow-md shrink-0 flex items-center gap-2"
          >
            <span>Start Benchmark</span>
            <ChevronRight className="w-4 h-4" />
          </Link>
        </div>
      </section>
    </div>
  );
}
