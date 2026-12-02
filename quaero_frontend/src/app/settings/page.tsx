'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { api } from '@/lib/api';
import {
  User as UserIcon,
  Lock,
  ArrowLeft,
  Camera,
  Trash2,
  Check,
  AlertCircle,
  Loader2,
  Sparkles,
  Sliders,
  Bell
} from 'lucide-react';

export default function SettingsPage() {
  const router = useRouter();
  const { user, refreshUser } = useAuth();

  const [activeNav, setActiveNav] = useState<'general' | 'security' | 'preferences'>('general');

  // General fields
  const [fullName, setFullName] = useState(user?.full_name || '');
  const [email, setEmail] = useState(user?.email || '');
  const [institution, setInstitution] = useState(user?.profile?.institution || 'University of California, Berkeley');
  const [academicStatus, setAcademicStatus] = useState(user?.profile?.academic_status || 'University Student · Cognitive Science');
  const [bio, setBio] = useState(user?.profile?.bio || '');
  const [location, setLocation] = useState(user?.profile?.location || 'Berkeley, CA');
  const [targetMastery, setTargetMastery] = useState(user?.profile?.target_mastery || 90);

  // Password fields
  const [oldPassword, setOldPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  const [saving, setSaving] = useState(false);
  const [statusMessage, setStatusMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const handleSaveGeneral = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setStatusMessage(null);

    const nameParts = fullName.trim().split(' ');
    const firstName = nameParts[0] || '';
    const lastName = nameParts.slice(1).join(' ') || '';

    try {
      await api.updateProfile({
        first_name: firstName,
        last_name: lastName,
        email,
        institution,
        academic_status: academicStatus,
        bio,
        location,
        target_mastery: targetMastery,
      });
      await refreshUser();
      setStatusMessage({ type: 'success', text: 'Personal details updated successfully.' });
    } catch (err: any) {
      setStatusMessage({ type: 'error', text: err.message || 'Failed to update profile details.' });
    } finally {
      setSaving(false);
    }
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (newPassword !== confirmPassword) {
      setStatusMessage({ type: 'error', text: 'New passwords do not match.' });
      return;
    }
    setSaving(true);
    setStatusMessage(null);

    try {
      await api.changePassword({
        old_password: oldPassword,
        new_password: newPassword,
      });
      setStatusMessage({ type: 'success', text: 'Password changed successfully.' });
      setOldPassword('');
      setNewPassword('');
      setConfirmPassword('');
    } catch (err: any) {
      setStatusMessage({ type: 'error', text: err.message || 'Failed to update password.' });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-[1140px] w-full mx-auto px-4 sm:px-8 py-10">
      
      {/* Clean Breadcrumb & Page Header */}
      <div className="flex flex-col gap-3 mb-8">
        <div className="flex items-center justify-between">
          <nav className="flex items-center gap-2 text-xs text-on-surface-variant font-medium">
            <Link href="/profile" className="hover:text-primary transition-colors flex items-center gap-1">
              <UserIcon className="w-3.5 h-3.5" />
              <span>Profile</span>
            </Link>
            <span>/</span>
            <span className="text-on-surface font-semibold">Settings</span>
          </nav>
          
          <Link
            href="/profile"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-on-surface-variant hover:bg-surface-container text-xs font-semibold transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Profile</span>
          </Link>
        </div>

        <div>
          <h1 className="text-3xl font-extrabold text-on-surface tracking-tight">Account Settings</h1>
          <p className="text-sm text-on-surface-variant mt-1">Manage your personal information, profile identity, and security preferences.</p>
        </div>
      </div>

      {/* Status Alert */}
      {statusMessage && (
        <div
          className={`p-4 rounded-2xl mb-6 text-xs font-semibold flex items-center gap-2.5 ${
            statusMessage.type === 'success'
              ? 'bg-secondary-container/30 text-on-secondary-container border border-secondary/20'
              : 'bg-error-container text-on-error-container border border-error/20'
          }`}
        >
          {statusMessage.type === 'success' ? <Check className="w-4 h-4 text-secondary" /> : <AlertCircle className="w-4 h-4 text-error" />}
          <span>{statusMessage.text}</span>
        </div>
      )}

      {/* Layout Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        
        {/* Left Sidebar Column: Streamlined vertical navigation */}
        <aside className="lg:col-span-3 flex flex-col">
          <nav className="bg-surface-container-lowest rounded-2xl p-2 shadow-sm border border-surface-container-high/60 flex flex-col gap-1 text-sm font-semibold">
            <button
              type="button"
              onClick={() => setActiveNav('general')}
              className={`flex items-center gap-3 px-3.5 py-3 rounded-xl transition-all ${
                activeNav === 'general' ? 'bg-surface-container text-primary font-bold' : 'text-on-surface-variant hover:bg-surface-container-low'
              }`}
            >
              <UserIcon className="w-4 h-4 text-primary" />
              <span>General Details</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveNav('security')}
              className={`flex items-center gap-3 px-3.5 py-3 rounded-xl transition-all ${
                activeNav === 'security' ? 'bg-surface-container text-primary font-bold' : 'text-on-surface-variant hover:bg-surface-container-low'
              }`}
            >
              <Lock className="w-4 h-4 text-outline" />
              <span>Security & Password</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveNav('preferences')}
              className={`flex items-center gap-3 px-3.5 py-3 rounded-xl transition-all ${
                activeNav === 'preferences' ? 'bg-surface-container text-primary font-bold' : 'text-on-surface-variant hover:bg-surface-container-low'
              }`}
            >
              <Sliders className="w-4 h-4 text-outline" />
              <span>Adaptive Preferences</span>
            </button>
          </nav>
        </aside>

        {/* Right Main Content Area */}
        <main className="lg:col-span-9 flex flex-col gap-6">
          {activeNav === 'general' && (
            <section className="bg-surface-container-lowest rounded-3xl p-8 shadow-sm border border-surface-container-high/60 space-y-6">
              <div className="pb-6 border-b border-surface-container-high/50">
                <h2 className="text-xl font-bold text-on-surface tracking-tight">Personal Details</h2>
                <p className="text-xs text-on-surface-variant mt-1">Update your photo and student profile information.</p>
              </div>

              {/* Avatar Media Section */}
              <div className="flex flex-col sm:flex-row items-center gap-6 pb-6 border-b border-surface-container-high/50">
                <div className="w-20 h-20 rounded-full overflow-hidden ring-4 ring-surface-container-low shadow-sm shrink-0">
                  <img
                    src={user?.profile?.avatar_url || "https://lh3.googleusercontent.com/aida-public/AB6AXuBbQi7GSsypJl6kA7XYOnin0ySE7RDUw6Mfl5bAL54FqUnPsJ-WbIMpKyQie3ZlfXir6tIvgDkKowUbacW0OqrsjFlXMR9azJqZRLCHo_uYJ7Jv_KYCYzOThMghHksQhuTZNr1CvI5On3DyeDkNyvoQGRIHmH6etCMRQ6ben6uf1qRWGwOGVRbi7-PrR0GP5CX5MXTYRC0sDSB8ldocHfypx5jx_t-TufOUHsSo1345cx-OBrNkOzNt"}
                    alt={user?.username}
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="flex-1 text-center sm:text-left space-y-1">
                  <h3 className="text-sm font-bold text-on-surface">Profile Avatar</h3>
                  <p className="text-xs text-on-surface-variant">JPG, GIF, or PNG. Scaled automatically across leaderboards.</p>
                </div>
              </div>

              {/* Form Fields */}
              <form onSubmit={handleSaveGeneral} className="space-y-5">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-on-surface" htmlFor="fullName">Full Name</label>
                    <input
                      id="fullName"
                      type="text"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      className="w-full h-11 px-4 rounded-xl bg-surface-container-low text-on-surface text-sm border border-transparent focus:border-primary-container focus:bg-surface-container-lowest focus:outline-none transition-all"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-on-surface" htmlFor="email">Email Address</label>
                    <input
                      id="email"
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="w-full h-11 px-4 rounded-xl bg-surface-container-low text-on-surface text-sm border border-transparent focus:border-primary-container focus:bg-surface-container-lowest focus:outline-none transition-all"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-on-surface" htmlFor="institution">University / Institution</label>
                    <input
                      id="institution"
                      type="text"
                      value={institution}
                      onChange={(e) => setInstitution(e.target.value)}
                      className="w-full h-11 px-4 rounded-xl bg-surface-container-low text-on-surface text-sm border border-transparent focus:border-primary-container focus:bg-surface-container-lowest focus:outline-none transition-all"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-on-surface" htmlFor="academicStatus">Academic Status / Major</label>
                    <input
                      id="academicStatus"
                      type="text"
                      value={academicStatus}
                      onChange={(e) => setAcademicStatus(e.target.value)}
                      className="w-full h-11 px-4 rounded-xl bg-surface-container-low text-on-surface text-sm border border-transparent focus:border-primary-container focus:bg-surface-container-lowest focus:outline-none transition-all"
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-on-surface" htmlFor="bio">Research Bio & Cognition Interests</label>
                  <textarea
                    id="bio"
                    rows={3}
                    value={bio}
                    onChange={(e) => setBio(e.target.value)}
                    className="w-full p-4 rounded-xl bg-surface-container-low text-on-surface text-sm border border-transparent focus:border-primary-container focus:bg-surface-container-lowest focus:outline-none transition-all"
                  />
                </div>

                <div className="pt-2 flex justify-end">
                  <button
                    type="submit"
                    disabled={saving}
                    className="px-6 py-2.5 rounded-full bg-primary-container hover:bg-primary text-on-primary font-bold text-xs shadow-md transition-all flex items-center gap-2"
                  >
                    {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Check className="w-4 h-4" />}
                    <span>Save Changes</span>
                  </button>
                </div>
              </form>
            </section>
          )}

          {activeNav === 'security' && (
            <section className="bg-surface-container-lowest rounded-3xl p-8 shadow-sm border border-surface-container-high/60 space-y-6">
              <div className="pb-6 border-b border-surface-container-high/50">
                <h2 className="text-xl font-bold text-on-surface tracking-tight">Security & Credentials</h2>
                <p className="text-xs text-on-surface-variant mt-1">Update your password and authentication tokens.</p>
              </div>

              <form onSubmit={handleChangePassword} className="space-y-5 max-w-md">
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-on-surface" htmlFor="oldPassword">Current Password</label>
                  <input
                    id="oldPassword"
                    type="password"
                    required
                    value={oldPassword}
                    onChange={(e) => setOldPassword(e.target.value)}
                    className="w-full h-11 px-4 rounded-xl bg-surface-container-low text-sm border focus:outline-none focus:border-primary-container"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-on-surface" htmlFor="newPassword">New Password</label>
                  <input
                    id="newPassword"
                    type="password"
                    required
                    minLength={6}
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    className="w-full h-11 px-4 rounded-xl bg-surface-container-low text-sm border focus:outline-none focus:border-primary-container"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-on-surface" htmlFor="confirmPassword">Confirm New Password</label>
                  <input
                    id="confirmPassword"
                    type="password"
                    required
                    minLength={6}
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    className="w-full h-11 px-4 rounded-xl bg-surface-container-low text-sm border focus:outline-none focus:border-primary-container"
                  />
                </div>

                <div className="pt-2">
                  <button
                    type="submit"
                    disabled={saving}
                    className="px-6 py-2.5 rounded-full bg-primary-container hover:bg-primary text-on-primary font-bold text-xs shadow-md transition-all flex items-center gap-2"
                  >
                    {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Lock className="w-4 h-4" />}
                    <span>Update Password</span>
                  </button>
                </div>
              </form>
            </section>
          )}

          {activeNav === 'preferences' && (
            <section className="bg-surface-container-lowest rounded-3xl p-8 shadow-sm border border-surface-container-high/60 space-y-6">
              <div className="pb-6 border-b border-surface-container-high/50">
                <h2 className="text-xl font-bold text-on-surface tracking-tight">Adaptive Optimization Target</h2>
                <p className="text-xs text-on-surface-variant mt-1">Customize your target mastery benchmarks and spaced repetition thresholds.</p>
              </div>

              <div className="space-y-6 max-w-md">
                <div className="space-y-2">
                  <div className="flex justify-between items-center text-xs">
                    <span className="font-bold text-on-surface">Target Mastery Threshold</span>
                    <span className="font-mono font-bold text-primary">{targetMastery}%</span>
                  </div>
                  <input
                    type="range"
                    min="60"
                    max="98"
                    value={targetMastery}
                    onChange={(e) => setTargetMastery(parseInt(e.target.value))}
                    className="w-full accent-primary h-2 bg-surface-container rounded-lg cursor-pointer"
                  />
                  <p className="text-[11px] text-on-surface-variant">
                    When you achieve this score across all core subtopics, Quaero marks the domain as Mastered.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={handleSaveGeneral}
                  disabled={saving}
                  className="px-6 py-2.5 rounded-full bg-primary-container hover:bg-primary text-on-primary font-bold text-xs shadow-md transition-all flex items-center gap-2"
                >
                  {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Check className="w-4 h-4" />}
                  <span>Save Target</span>
                </button>
              </div>
            </section>
          )}
        </main>
      </div>
    </div>
  );
}
