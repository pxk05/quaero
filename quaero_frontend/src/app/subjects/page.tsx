'use client';

import React, { useEffect, useState, Suspense } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { api } from '@/lib/api';
import { Subject, Quiz } from '@/types';
import QuizCard from '@/components/QuizCard';
import { BookOpen, Search, Filter, Loader2, Sparkles, ChevronRight } from 'lucide-react';

function SubjectsContent() {
  const searchParams = useSearchParams();
  const searchParam = searchParams.get('search') || '';

  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [quizzes, setQuizzes] = useState<Quiz[]>([]);
  const [selectedSubject, setSelectedSubject] = useState<string>('all');
  const [selectedDifficulty, setSelectedDifficulty] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState(searchParam);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([api.getSubjects(), api.getQuizzes()])
      .then(([subjectsData, quizzesData]) => {
        setSubjects(subjectsData);
        setQuizzes(quizzesData);
      })
      .catch((err) => console.error(err))
      .finally(() => setLoading(false));
  }, []);

  const filteredQuizzes = quizzes.filter((quiz) => {
    const matchesSubject = selectedSubject === 'all' || quiz.subject_slug === selectedSubject;
    const matchesDifficulty = selectedDifficulty === 'all' || quiz.difficulty === selectedDifficulty;
    const matchesSearch =
      !searchQuery.trim() ||
      quiz.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      quiz.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
      quiz.subject_name.toLowerCase().includes(searchQuery.toLowerCase());

    return matchesSubject && matchesDifficulty && matchesSearch;
  });

  if (loading) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center py-24 gap-4">
        <Loader2 className="w-10 h-10 animate-spin text-primary" />
        <p className="text-sm font-semibold text-on-surface-variant">Loading academic curriculum...</p>
      </div>
    );
  }

  return (
    <div className="w-full max-w-[1280px] mx-auto px-4 sm:px-8 py-10 flex flex-col gap-10">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-6 border-b border-surface-container-high/60">
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-surface-container text-primary text-xs font-semibold mb-2">
            <BookOpen className="w-3.5 h-3.5" />
            <span>Academic Knowledge Catalog</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-on-surface tracking-tight">
            Subjects & Quizzes
          </h1>
          <p className="text-sm text-on-surface-variant mt-1 max-w-xl">
            Explore adaptive question sets calibrated across STEM disciplines and language benchmarks.
          </p>
        </div>

        {/* Search Input */}
        <div className="relative w-full md:w-80">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-on-surface-variant w-4 h-4" />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search topics, formulas..."
            className="w-full h-11 pl-10 pr-4 bg-surface-container-lowest border border-surface-container-high rounded-2xl text-sm focus:outline-none focus:ring-2 focus:ring-primary-container"
          />
        </div>
      </div>

      {/* Domain Cards Strip */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        <button
          type="button"
          onClick={() => setSelectedSubject('all')}
          className={`p-4 rounded-2xl border text-center transition-all ${
            selectedSubject === 'all'
              ? 'bg-primary-container text-on-primary border-transparent shadow-md'
              : 'bg-surface-container-lowest text-on-surface border-surface-container-high/60 hover:bg-surface-container-low'
          }`}
        >
          <span className="text-xs font-bold block">All Domains</span>
          <span className="text-[11px] opacity-80">{quizzes.length} Quizzes</span>
        </button>

        {subjects.map((sub) => (
          <button
            key={sub.id}
            type="button"
            onClick={() => setSelectedSubject(sub.slug)}
            className={`p-4 rounded-2xl border text-center transition-all ${
              selectedSubject === sub.slug
                ? 'bg-primary-container text-on-primary border-transparent shadow-md'
                : 'bg-surface-container-lowest text-on-surface border-surface-container-high/60 hover:bg-surface-container-low'
            }`}
          >
            <span className="text-xs font-bold block truncate">{sub.name}</span>
            <span className="text-[11px] opacity-80">
              {sub.mastery_percentage ? `${sub.mastery_percentage}% mastery` : `${sub.quiz_count} Quizzes`}
            </span>
          </button>
        ))}
      </div>

      {/* Difficulty Filter */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1">
        <span className="text-xs font-bold uppercase tracking-wider text-outline shrink-0 mr-2">Difficulty:</span>
        {['all', 'Beginner', 'Intermediate', 'Advanced', 'Adaptive'].map((diff) => (
          <button
            key={diff}
            type="button"
            onClick={() => setSelectedDifficulty(diff)}
            className={`px-3.5 py-1.5 rounded-full text-xs font-semibold capitalize transition-all ${
              selectedDifficulty === diff
                ? 'bg-surface-container-highest text-primary font-bold'
                : 'bg-surface-container-low text-on-surface-variant hover:bg-surface-container'
            }`}
          >
            {diff}
          </button>
        ))}
      </div>

      {/* Quizzes Grid */}
      {filteredQuizzes.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
          {filteredQuizzes.map((quiz) => (
            <QuizCard key={quiz.id} quiz={quiz} />
          ))}
        </div>
      ) : (
        <div className="py-20 text-center rounded-3xl bg-surface-container-lowest border border-surface-container-high/60 space-y-3">
          <Sparkles className="w-8 h-8 text-outline mx-auto" />
          <h3 className="text-lg font-bold text-on-surface">No quizzes found</h3>
          <p className="text-sm text-on-surface-variant">Try selecting a different domain or clearing your search term.</p>
          <button
            type="button"
            onClick={() => { setSelectedSubject('all'); setSelectedDifficulty('all'); setSearchQuery(''); }}
            className="px-5 py-2 rounded-full bg-surface-container text-primary font-semibold text-xs"
          >
            Reset Filters
          </button>
        </div>
      )}
    </div>
  );
}

export default function SubjectsPage() {
  return (
    <Suspense fallback={
      <div className="flex-1 flex flex-col items-center justify-center py-24 gap-4">
        <Loader2 className="w-10 h-10 animate-spin text-primary" />
        <p className="text-sm font-semibold text-on-surface-variant">Loading catalog...</p>
      </div>
    }>
      <SubjectsContent />
    </Suspense>
  );
}

