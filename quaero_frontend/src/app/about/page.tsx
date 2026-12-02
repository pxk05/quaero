import React from 'react';
import Link from 'next/link';
import { Sparkles, Brain, Cpu, Database, CheckCircle2, ArrowRight } from 'lucide-react';

export default function AboutPage() {
  return (
    <div className="max-w-4xl mx-auto w-full py-12 px-4 sm:px-6 space-y-12">
      {/* Header */}
      <div className="text-center space-y-3">
        <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-surface-container text-primary text-xs font-semibold">
          <Sparkles className="w-3.5 h-3.5" />
          <span>System Architecture & Methodology</span>
        </div>
        <h1 className="text-3xl sm:text-5xl font-extrabold text-on-surface tracking-tight">
          How Quaero Works
        </h1>
        <p className="text-base text-on-surface-variant max-w-2xl mx-auto">
          Combining pre-trained gradient boosting decision trees with dynamic relational feature pipelines to predict student knowledge mastery in real time.
        </p>
      </div>

      {/* 3 Pillars */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="p-6 rounded-3xl bg-surface-container-lowest border border-surface-container-high/60 shadow-sm space-y-3">
          <div className="w-10 h-10 rounded-2xl bg-surface-container flex items-center justify-center text-primary">
            <Database className="w-5 h-5" />
          </div>
          <h3 className="text-base font-bold text-on-surface">1. Relational Telemetry</h3>
          <p className="text-xs text-on-surface-variant leading-relaxed">
            Every submission captures question response latencies in milliseconds, hint requests, opportunity counts, and historical domain accuracy.
          </p>
        </div>

        <div className="p-6 rounded-3xl bg-surface-container-lowest border border-surface-container-high/60 shadow-sm space-y-3">
          <div className="w-10 h-10 rounded-2xl bg-surface-container flex items-center justify-center text-secondary">
            <Cpu className="w-5 h-5" />
          </div>
          <h3 className="text-base font-bold text-on-surface">2. 11-Feature Vector</h3>
          <p className="text-xs text-on-surface-variant leading-relaxed">
            The pipeline transforms PostgreSQL metrics into a normalized 11-dimensional feature matrix with zero data leakage.
          </p>
        </div>

        <div className="p-6 rounded-3xl bg-surface-container-lowest border border-surface-container-high/60 shadow-sm space-y-3">
          <div className="w-10 h-10 rounded-2xl bg-surface-container flex items-center justify-center text-primary-container">
            <Brain className="w-5 h-5" />
          </div>
          <h3 className="text-base font-bold text-on-surface">3. XGBoost Inference</h3>
          <p className="text-xs text-on-surface-variant leading-relaxed">
            Our pre-trained gradient-boosted decision trees calculate class probabilities to differentiate between cognitive velocity and cognitive friction.
          </p>
        </div>
      </div>

      {/* The 11 Features Table */}
      <div className="bg-surface-container-lowest rounded-3xl p-8 border border-surface-container-high/60 shadow-sm space-y-4">
        <h2 className="text-xl font-bold text-on-surface tracking-tight">Canonical 11 ML Feature Specification</h2>
        <p className="text-xs text-on-surface-variant">
          Strictly validated against the pre-trained <code className="font-mono text-primary font-bold">quaero.pkl</code> model schema:
        </p>

        <div className="overflow-x-auto pt-2">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="border-b border-surface-container-high/60 text-outline">
                <th className="py-2.5 px-3">#</th>
                <th className="py-2.5 px-3">Feature Name</th>
                <th className="py-2.5 px-3">Type</th>
                <th className="py-2.5 px-3">Description</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-surface-container-high/30 text-on-surface">
              <tr>
                <td className="py-2 px-3 font-mono">1</td>
                <td className="py-2 px-3 font-mono font-bold text-primary">attempt_count</td>
                <td className="py-2 px-3 text-outline-variant">float</td>
                <td className="py-2 px-3">Attempts on current benchmark</td>
              </tr>
              <tr>
                <td className="py-2 px-3 font-mono">2</td>
                <td className="py-2 px-3 font-mono font-bold text-primary">ms_first_response</td>
                <td className="py-2 px-3 text-outline-variant">float</td>
                <td className="py-2 px-3">Average response time per question in ms</td>
              </tr>
              <tr>
                <td className="py-2 px-3 font-mono">3</td>
                <td className="py-2 px-3 font-mono font-bold text-primary">hint_count</td>
                <td className="py-2 px-3 text-outline-variant">float</td>
                <td className="py-2 px-3">Hints requested in active session</td>
              </tr>
              <tr>
                <td className="py-2 px-3 font-mono">4</td>
                <td className="py-2 px-3 font-mono font-bold text-primary">opportunity</td>
                <td className="py-2 px-3 text-outline-variant">float</td>
                <td className="py-2 px-3">Encounter count for this skill/domain</td>
              </tr>
              <tr>
                <td className="py-2 px-3 font-mono">5</td>
                <td className="py-2 px-3 font-mono font-bold text-primary">prior_interaction_count</td>
                <td className="py-2 px-3 text-outline-variant">float</td>
                <td className="py-2 px-3">Total historical questions answered by student</td>
              </tr>
              <tr>
                <td className="py-2 px-3 font-mono">6</td>
                <td className="py-2 px-3 font-mono font-bold text-primary">prior_correct_count</td>
                <td className="py-2 px-3 text-outline-variant">float</td>
                <td className="py-2 px-3">Total historical correct answers</td>
              </tr>
              <tr>
                <td className="py-2 px-3 font-mono">7</td>
                <td className="py-2 px-3 font-mono font-bold text-primary">prior_student_accuracy</td>
                <td className="py-2 px-3 text-outline-variant">float</td>
                <td className="py-2 px-3">Global accuracy ratio (0.0 to 1.0)</td>
              </tr>
              <tr>
                <td className="py-2 px-3 font-mono">8</td>
                <td className="py-2 px-3 font-mono font-bold text-primary">prior_hint_count</td>
                <td className="py-2 px-3 text-outline-variant">float</td>
                <td className="py-2 px-3">Total historical hints requested</td>
              </tr>
              <tr>
                <td className="py-2 px-3 font-mono">9</td>
                <td className="py-2 px-3 font-mono font-bold text-primary">skill_prior_interactions</td>
                <td className="py-2 px-3 text-outline-variant">float</td>
                <td className="py-2 px-3">Total questions answered in specific domain</td>
              </tr>
              <tr>
                <td className="py-2 px-3 font-mono">10</td>
                <td className="py-2 px-3 font-mono font-bold text-primary">skill_prior_correct</td>
                <td className="py-2 px-3 text-outline-variant">float</td>
                <td className="py-2 px-3">Total correct answers in specific domain</td>
              </tr>
              <tr>
                <td className="py-2 px-3 font-mono">11</td>
                <td className="py-2 px-3 font-mono font-bold text-primary">skill_prior_accuracy</td>
                <td className="py-2 px-3 text-outline-variant">float</td>
                <td className="py-2 px-3">Domain-specific accuracy ratio (0.0 to 1.0)</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      {/* CTA */}
      <div className="text-center">
        <Link
          href="/dashboard"
          className="inline-flex items-center gap-2 px-8 py-3.5 rounded-full bg-primary-container text-on-primary font-bold text-sm shadow-md hover:bg-primary transition-all"
        >
          <span>Return to Dashboard</span>
          <ArrowRight className="w-4 h-4" />
        </Link>
      </div>
    </div>
  );
}
