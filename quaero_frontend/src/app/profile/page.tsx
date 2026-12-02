'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { api } from '@/lib/api';
import { DashboardData, QuizResultItem } from '@/types';
import {
  User as UserIcon,
  Calendar,
  MapPin,
  CheckCircle2,
  TrendingUp,
  Award,
  BookOpen,
  Edit,
  Loader2,
  Sliders,
  Settings
} from 'lucide-react';

export default function ProfilePage() {
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();
  const [dashboardData, setDashboardData] = useState<DashboardData | null>(null);
  const [activeTab, setActiveTab] = useState<'overview' | 'activity' | 'skills'>('overview');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!authLoading && !user) {
      router.push('/login');
      return;
    }

    if (user) {
      api.getDashboardData()
        .then((res) => setDashboardData(res))
        .catch((err) => console.error(err))
        .finally(() => setLoading(false));
    }
  }, [user, authLoading, router]);

  if (authLoading || loading) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center py-24 gap-4">
        <Loader2 className="w-10 h-10 animate-spin text-primary" />
        <p className="text-sm font-semibold text-on-surface-variant">Loading student profile...</p>
      </div>
    );
  }

  const profile = user?.profile;
  const stats = dashboardData?.stats;

  return (
    <div className="max-w-6xl mx-auto w-full py-8 px-4 sm:px-6 space-y-8">
      
      {/* Profile Header / Hero Card */}
      <section className="bg-surface-container-lowest rounded-3xl p-8 border border-surface-container-high/60 shadow-sm flex flex-col lg:flex-row items-start lg:items-center justify-between gap-8 relative overflow-hidden">
        <div className="flex flex-col sm:flex-row items-start sm:items-center gap-6 relative z-10">
          <div className="relative shrink-0">
            <img
              src={profile?.avatar_url || "https://lh3.googleusercontent.com/aida-public/AB6AXuBbQi7GSsypJl6kA7XYOnin0ySE7RDUw6Mfl5bAL54FqUnPsJ-WbIMpKyQie3ZlfXir6tIvgDkKowUbacW0OqrsjFlXMR9azJqZRLCHo_uYJ7Jv_KYCYzOThMghHksQhuTZNr1CvI5On3DyeDkNyvoQGRIHmH6etCMRQ6ben6uf1qRWGwOGVRbi7-PrR0GP5CX5MXTYRC0sDSB8ldocHfypx5jx_t-TufOUHsSo1345cx-OBrNkOzNt"}
              alt={user?.full_name || user?.username}
              className="w-24 h-24 rounded-2xl object-cover shadow-sm ring-1 ring-surface-container-high"
            />
            <span className="absolute -bottom-1 -right-1 bg-secondary text-on-secondary rounded-full p-1 shadow-sm flex items-center justify-center" title="Verified Student">
              <CheckCircle2 className="w-4 h-4" />
            </span>
          </div>

          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-3">
              <h1 className="text-2xl sm:text-3xl font-bold text-on-surface tracking-tight">
                {user?.full_name || user?.username}
              </h1>
              <span className="px-3 py-1 rounded-full text-xs font-semibold bg-surface-container text-primary">
                {profile?.academic_status || 'University Student'}
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-y-1 gap-x-3 text-on-surface-variant text-xs font-medium">
              <span className="flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5 text-outline" />
                Joined {profile?.joined_date || 'September 2026'}
              </span>
              <span className="text-outline-variant">•</span>
              <span className="flex items-center gap-1.5">
                <MapPin className="w-3.5 h-3.5 text-outline" />
                {profile?.location || 'Berkeley, CA'}
              </span>
              <span className="text-outline-variant">•</span>
              <span className="font-mono px-2 py-0.5 rounded bg-surface-container text-on-surface font-semibold">
                @{profile?.handle || user?.username}
              </span>
            </div>
          </div>
        </div>

        {/* Quick Stats Pill Row */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-6 w-full lg:w-auto relative z-10">
          <div className="grid grid-cols-3 gap-3 p-2.5 bg-surface-container-low rounded-2xl border border-surface-container-high/40">
            <div className="flex flex-col items-center justify-center p-3 text-center min-w-[85px]">
              <div className="w-8 h-8 rounded-full bg-surface-container flex items-center justify-center text-primary mb-1">
                <BookOpen className="w-4 h-4" />
              </div>
              <span className="text-lg font-bold text-on-surface">{stats?.total_quizzes || 0}</span>
              <span className="text-[10px] uppercase font-bold text-on-surface-variant tracking-wider">Quizzes</span>
            </div>

            <div className="flex flex-col items-center justify-center p-3 text-center min-w-[85px] bg-surface-container-lowest rounded-xl shadow-sm border border-surface-container-high/40">
              <div className="w-8 h-8 rounded-full bg-surface-container-high flex items-center justify-center text-primary-container mb-1">
                <CheckCircle2 className="w-4 h-4" />
              </div>
              <span className="text-lg font-bold text-on-surface">{stats?.avg_score || 0}%</span>
              <span className="text-[10px] uppercase font-bold text-on-surface-variant tracking-wider">Avg Score</span>
            </div>

            <div className="flex flex-col items-center justify-center p-3 text-center min-w-[85px]">
              <div className="w-8 h-8 rounded-full bg-secondary-container/40 flex items-center justify-center text-secondary mb-1">
                <TrendingUp className="w-4 h-4" />
              </div>
              <span className="text-lg font-bold text-secondary">{stats?.overall_mastery || 0}%</span>
              <span className="text-[10px] uppercase font-bold text-secondary tracking-wider">Mastery</span>
            </div>
          </div>

          <Link
            href="/settings"
            className="px-5 py-3 rounded-full text-xs font-bold bg-surface-container-lowest border border-surface-container-high text-on-surface hover:bg-surface-container hover:text-primary transition-all shadow-sm flex items-center justify-center gap-2 shrink-0"
          >
            <Edit className="w-3.5 h-3.5" />
            <span>Edit Profile</span>
          </Link>
        </div>
      </section>

      {/* Tabs */}
      <nav className="flex items-center gap-2 border-b border-surface-container-high pb-px">
        {(['overview', 'activity', 'skills'] as const).map((tab) => (
          <button
            key={tab}
            type="button"
            onClick={() => setActiveTab(tab)}
            className={`px-5 py-2.5 text-xs font-bold capitalize rounded-t-xl transition-colors ${
              activeTab === tab
                ? 'text-primary bg-surface-container-lowest border-b-2 border-primary shadow-sm'
                : 'text-on-surface-variant hover:text-on-surface'
            }`}
          >
            {tab}
          </button>
        ))}
      </nav>

      {/* Tab Content */}
      {activeTab === 'overview' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* Left Column: Skill Mastery (7 Cols) */}
          <section className="lg:col-span-7 bg-surface-container-lowest rounded-3xl p-6 sm:p-8 shadow-sm border border-surface-container-high/60 space-y-6">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-lg font-bold text-on-surface">Subject Mastery</h2>
                <p className="text-xs text-on-surface-variant">High-level progress across your core learning domains</p>
              </div>
              <span className="text-xs font-bold px-3 py-1 rounded-full bg-surface-container text-on-surface-variant">
                {dashboardData?.skill_masteries.length || 0} Active Domains
              </span>
            </div>

            <div className="space-y-4 pt-2">
              {dashboardData?.skill_masteries.map((m) => (
                <div key={m.domain_name} className="p-4 rounded-2xl bg-surface-container-low border border-surface-container-high/40 space-y-2">
                  <div className="flex justify-between items-center">
                    <span className="font-bold text-sm text-on-surface">{m.domain_name}</span>
                    <span className="text-xs font-bold text-secondary">{m.mastery_percentage}%</span>
                  </div>
                  <div className="w-full h-2 bg-surface-container rounded-full overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all duration-500"
                      style={{
                        width: `${m.mastery_percentage}%`,
                        background: 'linear-gradient(90deg, #4338CA, #0D9488)',
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* Right Column: Bio & Institutional Meta (5 Cols) */}
          <aside className="lg:col-span-5 space-y-6">
            <div className="bg-surface-container-lowest rounded-3xl p-6 sm:p-8 shadow-sm border border-surface-container-high/60 space-y-4">
              <h3 className="text-base font-bold text-on-surface">Academic Identity</h3>
              <p className="text-xs text-on-surface-variant leading-relaxed">
                {profile?.bio || 'Exploring adaptive cognitive tracing algorithms and automated curriculum sequencing.'}
              </p>
              
              <div className="space-y-3 pt-3 border-t border-surface-container-high/40 text-xs">
                <div className="flex justify-between">
                  <span className="text-on-surface-variant">Institution</span>
                  <span className="font-semibold text-on-surface">{profile?.institution || 'UC Berkeley'}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-on-surface-variant">Target Mastery</span>
                  <span className="font-semibold text-secondary">{profile?.target_mastery || 90}%</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-on-surface-variant">Total XP Accumulated</span>
                  <span className="font-semibold text-primary">{profile?.xp_points || 0} XP</span>
                </div>
              </div>
            </div>
          </aside>
        </div>
      )}

      {activeTab === 'activity' && (
        <div className="bg-surface-container-lowest rounded-3xl p-6 sm:p-8 shadow-sm border border-surface-container-high/60 space-y-4">
          <h2 className="text-lg font-bold text-on-surface">Recent Quiz Activity</h2>
          {dashboardData?.recent_results && dashboardData.recent_results.length > 0 ? (
            <div className="space-y-3">
              {dashboardData.recent_results.map((res) => (
                <Link
                  key={res.id}
                  href={`/results/${res.id}`}
                  className="p-4 rounded-2xl bg-surface-container-low hover:bg-surface-container border border-surface-container-high/40 flex items-center justify-between transition-all"
                >
                  <div>
                    <h4 className="text-sm font-bold text-on-surface">{res.title}</h4>
                    <p className="text-xs text-on-surface-variant">
                      {res.correct_count} correct • {res.missed_count} missed • {Math.floor(res.time_spent_seconds / 60)}m
                    </p>
                  </div>
                  <span className="text-base font-bold text-primary">{res.score_percentage}%</span>
                </Link>
              ))}
            </div>
          ) : (
            <p className="text-sm text-on-surface-variant py-8 text-center">No recent activity recorded.</p>
          )}
        </div>
      )}

      {activeTab === 'skills' && (
        <div className="bg-surface-container-lowest rounded-3xl p-6 sm:p-8 shadow-sm border border-surface-container-high/60 space-y-6">
          <h2 className="text-lg font-bold text-on-surface">Complete Domain Knowledge Matrix</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {dashboardData?.skill_masteries.map((m) => (
              <div key={m.domain_name} className="p-5 rounded-2xl bg-surface-container-low border border-surface-container-high/30 space-y-3">
                <div className="flex justify-between items-center">
                  <span className="font-bold text-sm text-on-surface">{m.domain_name}</span>
                  <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-surface-container text-primary">
                    {m.status}
                  </span>
                </div>
                <div className="w-full h-2 bg-surface-container rounded-full overflow-hidden">
                  <div className="h-full bg-secondary rounded-full" style={{ width: `${m.mastery_percentage}%` }} />
                </div>
                <div className="flex justify-between text-xs text-on-surface-variant">
                  <span>{m.questions_answered} questions answered</span>
                  <span className="font-bold text-secondary">{m.mastery_percentage}%</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
