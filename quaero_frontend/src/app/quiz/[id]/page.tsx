'use client';

import React, { useEffect, useState, useRef } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { useAuth } from '@/context/AuthContext';
import { api } from '@/lib/api';
import { Quiz, Question, QuizSubmissionResponse } from '@/types';
import PythagoreanDiagram from '@/components/PythagoreanDiagram';
import {
  ArrowLeft,
  Check,
  Sparkles,
  HelpCircle,
  ArrowRight,
  Loader2,
  AlertTriangle,
  Clock,
  School,
  X
} from 'lucide-react';

export default function QuizRunnerPage() {
  const params = useParams();
  const quizId = params?.id as string;
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();

  const [quiz, setQuiz] = useState<Quiz | null>(null);
  const [loading, setLoading] = useState(true);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [userAnswers, setUserAnswers] = useState<Record<number, { key: string; timeMs: number; hintUsed: boolean }>>({});
  const [showHint, setShowHint] = useState<Record<number, boolean>>({});
  const [showExitConfirm, setShowExitConfirm] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Question telemetry
  const [totalSeconds, setTotalSeconds] = useState(0);
  const [questionSeconds, setQuestionSeconds] = useState(0);
  const questionStartTimeRef = useRef<number>(Date.now());

  useEffect(() => {
    if (!authLoading && !user) {
      router.push('/login');
      return;
    }

    if (quizId) {
      api.getQuiz(quizId)
        .then((data) => {
          setQuiz(data);
          questionStartTimeRef.current = Date.now();
        })
        .catch((err) => {
          setError(err.message || 'Failed to load quiz');
        })
        .finally(() => setLoading(false));
    }
  }, [quizId, user, authLoading, router]);

  // Timer Tick
  useEffect(() => {
    const interval = setInterval(() => {
      setTotalSeconds((s) => s + 1);
      setQuestionSeconds((s) => s + 1);
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  // Keyboard navigation & option selection (1,2,3,4 or A,B,C,D)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (!quiz?.questions || quiz.questions.length === 0) return;
      const currentQ = quiz.questions[currentIndex];
      if (!currentQ) return;

      const keyMap: Record<string, string> = {
        '1': 'A', 'a': 'A', 'A': 'A',
        '2': 'B', 'b': 'B', 'B': 'B',
        '3': 'C', 'c': 'C', 'C': 'C',
        '4': 'D', 'd': 'D', 'D': 'D',
      };

      if (keyMap[e.key]) {
        handleSelectOption(currentQ.id, keyMap[e.key]);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [quiz, currentIndex, userAnswers]);

  const handleSelectOption = (questionId: number, key: string) => {
    const timeSpentMs = Date.now() - questionStartTimeRef.current;
    setUserAnswers((prev) => ({
      ...prev,
      [questionId]: {
        key,
        timeMs: (prev[questionId]?.timeMs || 0) + timeSpentMs,
        hintUsed: !!showHint[questionId],
      },
    }));
  };

  const handleToggleHint = (questionId: number) => {
    setShowHint((prev) => ({
      ...prev,
      [questionId]: !prev[questionId],
    }));
    setUserAnswers((prev) => {
      if (prev[questionId]) {
        return { ...prev, [questionId]: { ...prev[questionId], hintUsed: true } };
      }
      return prev;
    });
  };

  const handleNext = () => {
    if (!quiz?.questions) return;
    questionStartTimeRef.current = Date.now();
    setQuestionSeconds(0);
    if (currentIndex < quiz.questions.length - 1) {
      setCurrentIndex((idx) => idx + 1);
    }
  };

  const handlePrev = () => {
    if (currentIndex > 0) {
      questionStartTimeRef.current = Date.now();
      setQuestionSeconds(0);
      setCurrentIndex((idx) => idx - 1);
    }
  };

  const handleSubmit = async () => {
    if (!quiz?.questions) return;
    setSubmitting(true);
    setError(null);

    let hintsCount = 0;
    const formattedAnswers = quiz.questions.map((q) => {
      const ans = userAnswers[q.id];
      if (ans?.hintUsed) hintsCount++;
      return {
        question_id: q.id,
        selected_key: ans?.key || '',
        time_spent_ms: ans?.timeMs || 15000,
        hint_used: ans?.hintUsed || false,
      };
    });

    try {
      const result: QuizSubmissionResponse = await api.submitQuiz(quiz.id, {
        answers: formattedAnswers,
        total_time_seconds: totalSeconds,
        hints_used: hintsCount,
      });

      if (result.success && result.result_id) {
        // Navigate to results page
        router.push(`/results/${result.result_id}`);
      } else {
        throw new Error('Invalid submission response.');
      }
    } catch (err: any) {
      setError(err.message || 'Failed to submit quiz.');
      setSubmitting(false);
    }
  };

  if (authLoading || loading) {
    return (
      <div className="flex-1 min-h-[calc(100vh-72px)] bg-inverse-surface flex flex-col items-center justify-center text-inverse-on-surface gap-4">
        <Loader2 className="w-10 h-10 animate-spin text-secondary-fixed" />
        <p className="text-sm font-semibold tracking-wide">Calibrating adaptive session matrix...</p>
      </div>
    );
  }

  if (error || !quiz || !quiz.questions || quiz.questions.length === 0) {
    return (
      <div className="flex-1 min-h-[calc(100vh-72px)] bg-inverse-surface flex items-center justify-center p-6 text-inverse-on-surface">
        <div className="max-w-md w-full bg-surface-container-lowest text-on-surface p-8 rounded-3xl shadow-xl space-y-4 text-center">
          <AlertTriangle className="w-10 h-10 text-error mx-auto" />
          <h2 className="text-xl font-bold">Session Unavailable</h2>
          <p className="text-sm text-on-surface-variant">{error || 'No questions found for this quiz.'}</p>
          <Link href="/dashboard" className="inline-block px-6 py-2.5 rounded-full bg-primary-container text-on-primary font-semibold text-sm">
            Back to Dashboard
          </Link>
        </div>
      </div>
    );
  }

  const currentQuestion = quiz.questions[currentIndex];
  const totalQuestions = quiz.questions.length;
  const progressPct = Math.round(((currentIndex + 1) / totalQuestions) * 100);
  const selectedKey = userAnswers[currentQuestion.id]?.key;
  const isHintOpen = showHint[currentQuestion.id];
  const isLastQuestion = currentIndex === totalQuestions - 1;
  const answeredCount = Object.keys(userAnswers).length;

  return (
    <div className="relative w-full min-h-[calc(100vh-72px)] bg-inverse-surface text-inverse-on-surface overflow-hidden flex flex-col justify-between select-none">
      
      {/* Background glow effects */}
      <div className="absolute inset-0 pointer-events-none opacity-40 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-primary-container/20 via-transparent to-transparent" />
      <div className="absolute top-1/4 -right-48 w-96 h-96 rounded-full bg-secondary-container/5 blur-3xl pointer-events-none" />
      <div className="absolute bottom-10 -left-48 w-96 h-96 rounded-full bg-primary/10 blur-3xl pointer-events-none" />

      {/* Main Container */}
      <div className="relative max-w-4xl mx-auto px-6 py-8 w-full flex-1 flex flex-col justify-between z-10">
        
        {/* Top Navigation & Telemetry Header */}
        <div className="w-full flex flex-col gap-6">
          <div className="flex items-center justify-between">
            
            {/* Exit Session */}
            <button
              type="button"
              onClick={() => setShowExitConfirm(true)}
              className="group flex items-center gap-2 text-on-surface-variant hover:text-surface-container-lowest transition-colors py-1.5 px-3 rounded-full hover:bg-surface-container-highest/10 focus:outline-none"
            >
              <ArrowLeft className="w-4 h-4 transition-transform group-hover:-translate-x-0.5" />
              <span className="text-sm font-semibold">Exit Session</span>
            </button>

            {/* Middle Meta: Question Index + Subject Pill */}
            <div className="flex items-center gap-3">
              <span className="text-[11px] uppercase text-outline-variant font-bold tracking-wider hidden sm:inline">
                Session Active
              </span>
              <span className="w-1 h-1 rounded-full bg-outline hidden sm:inline" />
              
              <div className="flex items-center gap-2 bg-surface-container-highest/10 px-3.5 py-1 rounded-full">
                <span className="text-sm font-bold text-surface-container-lowest">
                  Question {currentIndex + 1}
                </span>
                <span className="text-outline-variant text-xs">of {totalQuestions}</span>
              </div>

              <div className="hidden sm:flex items-center gap-1.5 px-3 py-1 rounded-full bg-secondary/20 text-secondary-container text-xs font-semibold">
                <School className="w-3.5 h-3.5" />
                <span>{quiz.subject_name}: {quiz.title}</span>
              </div>
            </div>

            {/* Circular Timer Ring */}
            <div className="flex items-center gap-2">
              <div className="relative flex items-center justify-center w-10 h-10">
                <svg className="w-10 h-10 -rotate-90 transform" viewBox="0 0 44 44">
                  <circle
                    className="text-surface-container-highest/15 stroke-current"
                    cx="22"
                    cy="22"
                    fill="none"
                    r="18"
                    strokeWidth="3"
                  />
                  <circle
                    className="text-secondary-fixed-dim stroke-current transition-all duration-1000 ease-linear"
                    cx="22"
                    cy="22"
                    fill="none"
                    r="18"
                    strokeDasharray="113.1"
                    strokeDashoffset={`${Math.max(0, 113.1 - ((questionSeconds % 60) / 60) * 113.1)}`}
                    strokeLinecap="round"
                    strokeWidth="3"
                  />
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <span className="font-mono text-xs font-bold text-surface-container-lowest">
                    {questionSeconds}s
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Progress Precision Track */}
          <div className="w-full flex items-center gap-3">
            <div className="flex-1 h-1.5 bg-surface-container-highest/15 rounded-full overflow-hidden">
              <div
                className="h-full bg-secondary rounded-full transition-all duration-500 ease-out"
                style={{ width: `${progressPct}%` }}
              />
            </div>
            <span className="font-mono text-xs text-outline-variant">{progressPct}%</span>
          </div>
        </div>

        {/* Main Study Focus Stage */}
        <div className="my-auto py-6 flex flex-col items-center max-w-3xl mx-auto w-full">
          
          {/* Adaptive Intelligence Diagnostic Pill */}
          <div className="flex items-center gap-2 px-4 py-1.5 rounded-full bg-secondary-container/10 text-secondary-fixed mb-6 shadow-sm text-xs font-medium">
            <Sparkles className="w-3.5 h-3.5 text-secondary-fixed animate-pulse" />
            <span>Adjusting next question difficulty based on dynamic mastery telemetry</span>
          </div>

          {/* Problem Statement */}
          <h1 className="text-xl sm:text-2xl font-bold text-center text-surface-container-lowest leading-relaxed mb-6">
            {currentQuestion.question_text}
          </h1>

          {/* Technical Diagram if present */}
          {currentQuestion.diagram_type === 'pythagorean_triangle' && (
            <div className="mb-8 w-full flex justify-center">
              <PythagoreanDiagram />
            </div>
          )}

          {/* Answer Options 2x2 Dense Grid */}
          <div className="w-full grid grid-cols-1 md:grid-cols-2 gap-4 max-w-2xl">
            {currentQuestion.options.map((option, idx) => {
              const isSelected = selectedKey === option.key;
              return (
                <div
                  key={option.id}
                  onClick={() => handleSelectOption(currentQuestion.id, option.key)}
                  className={`relative group flex items-center justify-between p-5 rounded-2xl cursor-pointer transition-all duration-200 border ${
                    isSelected
                      ? 'bg-secondary/20 border-secondary-container text-surface-container-lowest shadow-md ring-1 ring-secondary-container'
                      : 'bg-surface-container-highest/10 hover:bg-surface-container-highest/15 border-transparent text-surface-variant hover:text-surface-container-lowest'
                  }`}
                >
                  <div className="flex items-center gap-4">
                    <span
                      className={`w-9 h-9 rounded-xl flex items-center justify-center text-sm font-bold transition-all ${
                        isSelected
                          ? 'bg-secondary text-surface-container-lowest shadow-sm'
                          : 'bg-surface-container-highest/10 text-on-surface-variant group-hover:text-surface-container-lowest group-hover:bg-surface-container-highest/20'
                      }`}
                    >
                      {option.key}
                    </span>
                    <span className="text-base font-semibold tracking-wide">
                      {option.text}
                    </span>
                  </div>

                  <div className="flex items-center gap-2">
                    {isSelected ? (
                      <span className="flex items-center justify-center w-6 h-6 rounded-full bg-secondary-container text-on-secondary-container">
                        <Check className="w-4 h-4 font-bold" />
                      </span>
                    ) : (
                      <span className="hidden sm:inline-block font-mono text-xs px-2 py-0.5 rounded bg-surface-container-highest/10 text-outline-variant">
                        {idx + 1}
                      </span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Hint Accordion */}
          {currentQuestion.hint && (
            <div className="mt-6 w-full max-w-2xl">
              {isHintOpen ? (
                <div className="p-4 rounded-2xl bg-surface-container-highest/10 border border-secondary/30 text-xs text-secondary-container flex items-start gap-3">
                  <HelpCircle className="w-4 h-4 shrink-0 text-secondary-fixed mt-0.5" />
                  <div className="space-y-1">
                    <span className="font-bold uppercase tracking-wider block">Conceptual Hint:</span>
                    <p className="text-surface-container-highest">{currentQuestion.hint}</p>
                  </div>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => handleToggleHint(currentQuestion.id)}
                  className="flex items-center gap-1.5 text-xs text-outline-variant hover:text-secondary-container transition-colors mx-auto py-1 px-3 rounded-full hover:bg-surface-container-highest/5"
                >
                  <HelpCircle className="w-3.5 h-3.5" />
                  <span>Request Hint (-5 XP penalty on mastery score)</span>
                </button>
              )}
            </div>
          )}
        </div>

        {/* Bottom Navigation Controls */}
        <div className="w-full flex items-center justify-between pt-6 border-t border-surface-container-highest/10">
          <button
            type="button"
            disabled={currentIndex === 0}
            onClick={handlePrev}
            className="px-5 py-2.5 rounded-full text-sm font-semibold text-on-surface-variant hover:text-surface-container-lowest hover:bg-surface-container-highest/10 transition-colors disabled:opacity-30"
          >
            Previous
          </button>

          <div className="flex items-center gap-4">
            {isLastQuestion ? (
              <button
                type="button"
                disabled={submitting}
                onClick={handleSubmit}
                className="px-8 py-3 rounded-full bg-secondary text-surface-container-lowest font-bold text-sm hover:bg-secondary-fixed-dim transition-all shadow-lg flex items-center gap-2 disabled:opacity-50"
              >
                {submitting ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Grading & Synthesizing...</span>
                  </>
                ) : (
                  <>
                    <span>Submit Benchmark</span>
                    <Check className="w-4 h-4" />
                  </>
                )}
              </button>
            ) : (
              <button
                type="button"
                onClick={handleNext}
                className="px-8 py-3 rounded-full bg-primary-container hover:bg-primary text-on-primary font-bold text-sm transition-all shadow-md flex items-center gap-2"
              >
                <span>Next Question</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Exit Confirmation Dialog */}
      {showExitConfirm && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-6">
          <div className="max-w-sm w-full bg-surface-container-lowest text-on-surface p-6 rounded-3xl shadow-2xl space-y-4 animate-in fade-in zoom-in-95 duration-150">
            <h3 className="text-lg font-bold text-on-surface">Exit Quiz Session?</h3>
            <p className="text-xs text-on-surface-variant leading-relaxed">
              Your active session telemetry and question progress will be discarded. Are you sure you want to return to the catalog?
            </p>
            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setShowExitConfirm(false)}
                className="px-4 py-2 rounded-full text-xs font-semibold text-on-surface-variant hover:bg-surface-container transition-colors"
              >
                Stay in Session
              </button>
              <button
                type="button"
                onClick={() => router.push('/dashboard')}
                className="px-4 py-2 rounded-full bg-error text-on-error text-xs font-semibold hover:bg-error/90 transition-colors"
              >
                Exit Now
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
