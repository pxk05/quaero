'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import { api } from '@/lib/api';
import { Subject, Quiz } from '@/types';
import QuizCard from '@/components/QuizCard';
import { ArrowLeft, BookOpen, Loader2, Sparkles } from 'lucide-react';

export default function SubjectDetailPage() {
  const params = useParams();
  const slug = params?.slug as string;
  const router = useRouter();

  const [subject, setSubject] = useState<Subject | null>(null);
  const [quizzes, setQuizzes] = useState<Quiz[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (slug) {
      Promise.all([api.getSubject(slug), api.getQuizzes({ subject: slug })])
        .then(([subData, quizData]) => {
          setSubject(subData);
          setQuizzes(quizData);
        })
        .catch((err) => {
          console.error(err);
        })
        .finally(() => setLoading(false));
    }
  }, [slug]);

  if (loading) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center py-24 gap-4">
        <Loader2 className="w-10 h-10 animate-spin text-primary" />
        <p className="text-sm font-semibold text-on-surface-variant">Loading domain catalog...</p>
      </div>
    );
  }

  if (!subject) {
    return (
      <div className="max-w-md mx-auto py-24 text-center space-y-4">
        <h2 className="text-xl font-bold text-on-surface">Subject Not Found</h2>
        <Link href="/subjects" className="text-primary font-semibold text-sm hover:underline">
          Return to Subjects Catalog
        </Link>
      </div>
    );
  }

  return (
    <div className="w-full max-w-[1280px] mx-auto px-4 sm:px-8 py-10 flex flex-col gap-10">
      {/* Back button */}
      <div>
        <Link
          href="/subjects"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-on-surface-variant hover:text-primary transition-colors py-1 px-3 rounded-full hover:bg-surface-container"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to All Subjects</span>
        </Link>
      </div>

      {/* Hero Header */}
      <div className="p-8 sm:p-10 rounded-3xl bg-surface-container-lowest border border-surface-container-high/60 shadow-sm flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
        <div className="space-y-2 max-w-2xl">
          <span className="text-xs uppercase font-bold tracking-wider text-primary">Academic Domain</span>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-on-surface tracking-tight">
            {subject.name}
          </h1>
          <p className="text-sm text-on-surface-variant leading-relaxed">
            {subject.description || 'Master key theorems and algorithmic benchmarks with adaptive feedback.'}
          </p>
        </div>

        <div className="flex flex-col items-center justify-center p-5 rounded-2xl bg-surface-container-low min-w-[140px] text-center">
          <span className="text-2xl font-black text-secondary">
            {subject.mastery_percentage || 0}%
          </span>
          <span className="text-[11px] uppercase font-bold text-on-surface-variant tracking-wider">
            Domain Mastery
          </span>
        </div>
      </div>

      {/* Quizzes List */}
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <h2 className="text-2xl font-bold text-on-surface tracking-tight">Available Benchmark Quizzes</h2>
          <span className="text-xs font-semibold text-on-surface-variant">{quizzes.length} Quizzes Available</span>
        </div>

        {quizzes.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
            {quizzes.map((quiz) => (
              <QuizCard key={quiz.id} quiz={quiz} />
            ))}
          </div>
        ) : (
          <div className="py-16 text-center rounded-3xl bg-surface-container-lowest border border-surface-container-high/60 space-y-2">
            <p className="text-sm text-on-surface-variant">No quizzes currently published under this domain.</p>
          </div>
        )}
      </div>
    </div>
  );
}
