'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { ArrowRight, AlertCircle, Sparkles, Lock, User as UserIcon, Mail, GraduationCap } from 'lucide-react';

export default function RegisterPage() {
  const router = useRouter();
  const { register } = useAuth();

  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [fullName, setFullName] = useState('');
  const [academicStatus, setAcademicStatus] = useState('University Student · Cognitive Science');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      await register({
        username,
        email,
        password,
        full_name: fullName,
        academic_status: academicStatus,
      });
      router.push('/dashboard');
    } catch (err: any) {
      setError(err.message || 'Registration failed. Please check your inputs.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex-1 flex items-center justify-center py-12 px-6 lg:px-8">
      <div className="max-w-md w-full space-y-8 bg-surface-container-lowest p-8 sm:p-10 rounded-3xl border border-surface-container-high/60 shadow-xl">
        
        {/* Header */}
        <div className="text-center space-y-2">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-surface-container text-primary text-xs font-semibold">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Create Student Account</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-on-surface tracking-tight">
            Join Quaero
          </h1>
          <p className="text-xs sm:text-sm text-on-surface-variant">
            Unlock real-time machine learning benchmark tracking.
          </p>
        </div>

        {/* Error Banner */}
        {error && (
          <div className="p-4 rounded-2xl bg-error-container text-on-error-container text-xs flex items-center gap-3">
            <AlertCircle className="w-5 h-5 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1">
            <label className="text-xs font-bold uppercase tracking-wider text-on-surface" htmlFor="username">
              Username *
            </label>
            <div className="relative">
              <UserIcon className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-outline" />
              <input
                id="username"
                type="text"
                required
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="e.g. alex_sharma"
                className="w-full h-11 pl-10 pr-4 bg-surface-container-low border border-transparent focus:border-primary-container focus:bg-surface-container-lowest rounded-xl text-sm text-on-surface focus:outline-none transition-all"
              />
            </div>
          </div>

          <div className="space-y-1">
            <label className="text-xs font-bold uppercase tracking-wider text-on-surface" htmlFor="fullName">
              Full Name
            </label>
            <input
              id="fullName"
              type="text"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder="e.g. Alex Sharma"
              className="w-full h-11 px-4 bg-surface-container-low border border-transparent focus:border-primary-container focus:bg-surface-container-lowest rounded-xl text-sm text-on-surface focus:outline-none transition-all"
            />
          </div>

          <div className="space-y-1">
            <label className="text-xs font-bold uppercase tracking-wider text-on-surface" htmlFor="email">
              Email Address
            </label>
            <div className="relative">
              <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-outline" />
              <input
                id="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="alex@example.edu"
                className="w-full h-11 pl-10 pr-4 bg-surface-container-low border border-transparent focus:border-primary-container focus:bg-surface-container-lowest rounded-xl text-sm text-on-surface focus:outline-none transition-all"
              />
            </div>
          </div>

          <div className="space-y-1">
            <label className="text-xs font-bold uppercase tracking-wider text-on-surface" htmlFor="academicStatus">
              Academic Status
            </label>
            <div className="relative">
              <GraduationCap className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-outline" />
              <input
                id="academicStatus"
                type="text"
                value={academicStatus}
                onChange={(e) => setAcademicStatus(e.target.value)}
                placeholder="University Student · Cognitive Science"
                className="w-full h-11 pl-10 pr-4 bg-surface-container-low border border-transparent focus:border-primary-container focus:bg-surface-container-lowest rounded-xl text-sm text-on-surface focus:outline-none transition-all"
              />
            </div>
          </div>

          <div className="space-y-1">
            <label className="text-xs font-bold uppercase tracking-wider text-on-surface" htmlFor="password">
              Password *
            </label>
            <div className="relative">
              <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-outline" />
              <input
                id="password"
                type="password"
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Minimum 6 characters"
                className="w-full h-11 pl-10 pr-4 bg-surface-container-low border border-transparent focus:border-primary-container focus:bg-surface-container-lowest rounded-xl text-sm text-on-surface focus:outline-none transition-all"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full mt-2 py-3.5 rounded-full bg-primary-container hover:bg-primary text-on-primary font-bold text-sm shadow-md transition-all flex items-center justify-center gap-2 disabled:opacity-50"
          >
            {loading ? (
              <span>Creating Account...</span>
            ) : (
              <>
                <span>Register</span>
                <ArrowRight className="w-4 h-4" />
              </>
            )}
          </button>
        </form>

        {/* Footer Link */}
        <div className="text-center text-xs text-on-surface-variant">
          Already registered?{' '}
          <Link href="/login" className="font-bold text-primary hover:underline">
            Sign in
          </Link>
        </div>
      </div>
    </div>
  );
}
