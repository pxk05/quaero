import React from 'react';
import Link from 'next/link';
import { ArrowRight, BrainCircuit, Sparkles, CheckCircle2 } from 'lucide-react';
import { Quiz } from '@/types';

interface QuizCardProps {
  quiz: Quiz;
}

export default function QuizCard({ quiz }: QuizCardProps) {
  const difficultyBadgeClasses = {
    Beginner: 'bg-secondary-container/30 text-on-secondary-container',
    Intermediate: 'bg-surface-container text-on-surface-variant',
    Advanced: 'bg-error-container text-on-error-container',
    Adaptive: 'bg-surface-container-high text-primary font-bold',
  }[quiz.difficulty] || 'bg-surface-container text-on-surface';

  return (
    <article className="group bg-surface-container-lowest rounded-3xl overflow-hidden shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-200 border border-surface-container-high/60 flex flex-col justify-between">
      <div>
        {/* Cover Image & Subject Tag */}
        <div className="relative h-[140px] w-full bg-gradient-to-br from-indigo-900/10 via-surface-container to-surface-container-high overflow-hidden flex items-center justify-center">
          {quiz.image_url ? (
            <img
              src={quiz.image_url}
              alt={quiz.title}
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
            />
          ) : (
            <BrainCircuit className="w-12 h-12 text-primary/30" />
          )}
          <span className="absolute top-3 left-3 bg-surface-container-lowest/90 backdrop-blur-sm text-primary-container text-xs px-2.5 py-1 rounded-full uppercase font-bold tracking-wide shadow-sm">
            {quiz.subject_name}
          </span>
        </div>

        {/* Content */}
        <div className="p-5 flex flex-col gap-2">
          <h3 className="text-[17px] font-bold text-on-surface group-hover:text-primary transition-colors leading-snug">
            {quiz.title}
          </h3>

          <p className="text-xs text-on-surface-variant flex items-center gap-1.5 font-medium">
            <span>{quiz.question_count || 5} Questions</span>
            <span>•</span>
            <span>{quiz.estimated_minutes || 10} mins</span>
            <span>•</span>
            <span>{quiz.plays_count || 0} plays</span>
          </p>

          <div className="mt-1">
            <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold ${difficultyBadgeClasses}`}>
              {quiz.difficulty === 'Adaptive' && <Sparkles className="w-3 h-3 text-primary" />}
              {quiz.difficulty}
            </span>
          </div>
        </div>
      </div>

      {/* Button */}
      <div className="p-5 pt-0">
        <Link
          href={`/quiz/${quiz.id}`}
          className="w-full bg-primary-container hover:bg-primary text-on-primary text-sm font-semibold py-2.5 rounded-full transition-colors flex items-center justify-center gap-2 shadow-sm"
        >
          <span>Start Quiz</span>
          <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
        </Link>
      </div>
    </article>
  );
}
