'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import {
  Compass,
  BookOpen,
  BarChart3,
  User as UserIcon,
  Settings,
  Info,
  ChevronLeft,
  ChevronRight,
  LogOut,
  Sparkles,
  Zap,
  GraduationCap
} from 'lucide-react';

export default function Sidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const { user, logout } = useAuth();
  const [collapsed, setCollapsed] = useState(false);

  // Load collapsed preference from localStorage
  useEffect(() => {
    const saved = localStorage.getItem('quaero_sidebar_collapsed');
    if (saved !== null) {
      setCollapsed(saved === 'true');
    }
  }, []);

  const toggleCollapsed = () => {
    const next = !collapsed;
    setCollapsed(next);
    localStorage.setItem('quaero_sidebar_collapsed', String(next));
  };

  // Only render on authenticated routes
  if (!user) return null;

  // Don't show sidebar during full-screen quiz sessions
  if (pathname.startsWith('/quiz/')) return null;

  const navItems = [
    { label: 'Discover', href: '/dashboard', icon: Compass },
    { label: 'Subjects', href: '/subjects', icon: BookOpen },
    { label: 'Analytics', href: '/analytics', icon: BarChart3 },
    { label: 'Profile', href: '/profile', icon: UserIcon },
    { label: 'Settings', href: '/settings', icon: Settings },
    { label: 'Methodology', href: '/about', icon: Info },
  ];

  const quickSubjects = [
    { name: 'Mathematics', slug: 'mathematics', color: '#4338CA' },
    { name: 'Computer Science', slug: 'computer-science', color: '#2563EB' },
    { name: 'Biology', slug: 'biology', color: '#0D9488' },
    { name: 'Physics', slug: 'physics', color: '#7C3AED' },
  ];

  return (
    <aside
      className={`hidden lg:flex flex-col justify-between bg-surface-container-lowest border-r border-surface-container-high/70 transition-all duration-300 ease-in-out shrink-0 sticky top-[72px] h-[calc(100vh-72px)] z-30 select-none ${
        collapsed ? 'w-20 p-3' : 'w-64 p-5'
      }`}
    >
      {/* Top Section: Nav Links */}
      <div className="space-y-6">
        
        {/* Toggle & Section Title */}
        <div className="flex items-center justify-between px-1">
          {!collapsed && (
            <span className="text-[11px] font-bold uppercase tracking-wider text-outline">
              Navigation
            </span>
          )}
          <button
            type="button"
            onClick={toggleCollapsed}
            aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
            className="p-1.5 rounded-xl text-on-surface-variant hover:text-on-surface hover:bg-surface-container transition-colors ml-auto focus:outline-none"
            title={collapsed ? "Expand sidebar" : "Collapse sidebar"}
          >
            {collapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
          </button>
        </div>

        {/* Primary Navigation */}
        <nav className="space-y-1.5">
          {navItems.map((item) => {
            const isActive = pathname === item.href || (item.href !== '/dashboard' && item.href !== '/about' && pathname.startsWith(item.href));
            return (
              <Link
                key={item.label}
                href={item.href}
                className={`flex items-center gap-3.5 px-3.5 py-3 rounded-2xl text-sm font-semibold transition-all duration-200 group relative ${
                  isActive
                    ? 'bg-primary-container text-on-primary shadow-sm'
                    : 'text-on-surface-variant hover:bg-surface-container hover:text-on-surface'
                } ${collapsed ? 'justify-center px-0' : ''}`}
                title={collapsed ? item.label : undefined}
              >
                <item.icon className={`w-5 h-5 shrink-0 ${isActive ? 'text-on-primary' : 'text-outline group-hover:text-primary transition-colors'}`} />
                {!collapsed && <span>{item.label}</span>}
                
                {/* Collapsed Tooltip */}
                {collapsed && (
                  <span className="absolute left-full ml-3 px-2.5 py-1 bg-inverse-surface text-inverse-on-surface text-xs rounded-lg shadow-md whitespace-nowrap opacity-0 pointer-events-none group-hover:opacity-100 transition-opacity z-50">
                    {item.label}
                  </span>
                )}
              </Link>
            );
          })}
        </nav>

        {/* Quick Domain Shortcuts (when expanded) */}
        {!collapsed && (
          <div className="pt-4 border-t border-surface-container-high/50 space-y-2">
            <span className="text-[11px] font-bold uppercase tracking-wider text-outline px-1 block">
              Core Domains
            </span>
            <div className="space-y-1">
              {quickSubjects.map((sub) => (
                <Link
                  key={sub.slug}
                  href={`/subjects/${sub.slug}`}
                  className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-medium text-on-surface-variant hover:text-on-surface hover:bg-surface-container-low transition-colors"
                >
                  <span className="w-2 h-2 rounded-full shrink-0" style={{ backgroundColor: sub.color }} />
                  <span className="truncate">{sub.name}</span>
                </Link>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Bottom Section: User Streak / Stats & Logout */}
      <div className="space-y-3 pt-4 border-t border-surface-container-high/60">
        {!collapsed ? (
          <div className="p-3.5 rounded-2xl bg-surface-container-low border border-surface-container-high/40 space-y-2">
            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold text-on-surface flex items-center gap-1.5">
                <Zap className="w-3.5 h-3.5 text-secondary" />
                <span>Streak</span>
              </span>
              <span className="font-bold text-secondary">{user.profile?.streak_days || 3} Days</span>
            </div>
            <div className="flex items-center justify-between text-xs">
              <span className="text-on-surface-variant">XP Score</span>
              <span className="font-bold text-primary">{user.profile?.xp_points || 120} XP</span>
            </div>
          </div>
        ) : (
          <div className="flex justify-center" title={`${user.profile?.streak_days || 3} Days Streak`}>
            <div className="w-9 h-9 rounded-xl bg-secondary-container/40 text-secondary flex items-center justify-center font-bold text-xs">
              <Zap className="w-4 h-4" />
            </div>
          </div>
        )}

        <button
          type="button"
          onClick={async () => {
            await logout();
            router.push('/login');
          }}
          className={`w-full flex items-center gap-2.5 text-xs font-semibold text-error hover:bg-error-container/20 p-2.5 rounded-xl transition-colors ${
            collapsed ? 'justify-center px-0' : ''
          }`}
          title={collapsed ? "Log Out" : undefined}
        >
          <LogOut className="w-4 h-4 shrink-0" />
          {!collapsed && <span>Log Out</span>}
        </button>
      </div>
    </aside>
  );
}
