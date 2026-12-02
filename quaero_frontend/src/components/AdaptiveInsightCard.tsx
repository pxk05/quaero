'use client';

import React, { useState } from 'react';
import { Brain, ChevronDown, CheckCircle, TrendingUp, AlertCircle, Sparkles } from 'lucide-react';
import { AdaptiveInsight, TopicBreakdownItem } from '@/types';

interface AdaptiveInsightCardProps {
  insight: AdaptiveInsight;
  defaultOpen?: boolean;
}

export default function AdaptiveInsightCard({ insight, defaultOpen = true }: AdaptiveInsightCardProps) {
  const [isOpen, setIsOpen] = useState(defaultOpen);

  return (
    <div className="bg-surface-container-lowest rounded-3xl border border-surface-container-high/60 shadow-sm overflow-hidden transition-all duration-200">
      {/* Header */}
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className="w-full flex items-center justify-between p-6 text-left hover:bg-surface-container-low/50 transition-colors focus:outline-none"
      >
        <div className="flex items-center gap-4">
          <div className="w-10 h-10 rounded-2xl bg-surface-container flex items-center justify-center text-primary shrink-0">
            <Brain className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-base font-bold text-on-surface">Detailed Topic Breakdown & Adaptive Insights</h3>
            <p className="text-xs text-on-surface-variant">
              {insight.prediction || 'Neural Adaptive Telemetry'} • Confidence {Math.round(insight.confidence * 100)}%
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 text-on-surface-variant text-xs font-semibold">
          <span className="hidden sm:inline">{isOpen ? 'Hide Details' : 'View Details'}</span>
          <ChevronDown className={`w-5 h-5 transform transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`} />
        </div>
      </button>

      {/* Expandable Body */}
      {isOpen && (
        <div className="p-6 pt-2 border-t border-surface-container-high/50 space-y-6">
          {/* Main ML synthesis strip */}
          <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-surface-container to-surface-container-low p-5 text-left flex flex-col sm:flex-row items-start gap-4">
            <div className="w-1.5 h-full absolute left-0 top-0 bottom-0 bg-secondary rounded-l-2xl" />
            <div className="shrink-0 p-2.5 rounded-xl bg-surface-container-lowest text-primary-container shadow-sm">
              <Sparkles className="w-5 h-5 text-primary" />
            </div>
            <div className="flex-1 space-y-1.5">
              <div className="flex items-center gap-2">
                <span className="text-[11px] uppercase tracking-wider text-primary font-bold">Quaero Adaptive Engine</span>
                <span className="w-1.5 h-1.5 rounded-full bg-secondary" />
                <span className="text-xs text-on-surface-variant font-medium">Real-Time Synthesis</span>
              </div>
              <p className="text-sm text-on-surface leading-relaxed">
                <strong className="font-semibold text-primary-container">Adaptive Insight: </strong>
                {insight.insight}
              </p>
            </div>
          </div>

          {/* Topic breakdown grid */}
          {insight.topic_breakdown && insight.topic_breakdown.length > 0 && (
            <div className="space-y-3">
              <h4 className="text-xs font-bold uppercase tracking-wider text-outline">Evaluated Concepts</h4>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                {insight.topic_breakdown.map((topic, i) => {
                  const statusColors = {
                    Mastered: 'bg-secondary-container/40 text-on-secondary-container',
                    Proficient: 'bg-surface-container text-primary',
                    'Needs Practice': 'bg-error-container text-on-error-container',
                  }[topic.status] || 'bg-surface-container text-on-surface';

                  const barColor = {
                    Mastered: 'bg-secondary',
                    Proficient: 'bg-primary',
                    'Needs Practice': 'bg-error',
                  }[topic.status] || 'bg-primary';

                  return (
                    <div key={i} className="bg-surface-container-low rounded-2xl p-4 flex flex-col justify-between gap-3 border border-surface-container-high/30">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <span className="text-[11px] text-on-surface-variant uppercase tracking-wider block mb-0.5 font-medium">
                            Topic {i + 1}
                          </span>
                          <h5 className="text-sm font-bold text-on-surface">{topic.topic}</h5>
                        </div>
                        <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold ${statusColors}`}>
                          {topic.status === 'Mastered' && <CheckCircle className="w-3 h-3" />}
                          {topic.status === 'Proficient' && <TrendingUp className="w-3 h-3" />}
                          {topic.status === 'Needs Practice' && <AlertCircle className="w-3 h-3" />}
                          {topic.status}
                        </span>
                      </div>

                      <div>
                        <div className="flex justify-between items-center mb-1">
                          <span className="text-xs text-on-surface-variant">Accuracy</span>
                          <span className="text-sm font-bold text-on-surface">{topic.accuracy}%</span>
                        </div>
                        <div className="w-full h-1.5 rounded-full bg-surface-container overflow-hidden">
                          <div className={`h-full rounded-full ${barColor}`} style={{ width: `${topic.accuracy}%` }} />
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Recommendations list */}
          {insight.recommendations && insight.recommendations.length > 0 && (
            <div className="bg-surface-container-low/60 rounded-2xl p-4 border border-surface-container-high/40">
              <h4 className="text-xs font-bold uppercase tracking-wider text-primary mb-2">Next Optimization Steps</h4>
              <ul className="space-y-1.5 text-xs text-on-surface-variant">
                {insight.recommendations.map((rec, idx) => (
                  <li key={idx} className="flex items-start gap-2">
                    <span className="text-secondary font-bold">•</span>
                    <span>{rec}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
