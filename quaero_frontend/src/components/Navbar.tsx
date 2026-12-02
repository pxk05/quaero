'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { Search, Bell, ChevronDown, User as UserIcon, Settings, LogOut, BookOpen, Compass, BarChart3, Menu, X } from 'lucide-react';

export default function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const { user, logout } = useAuth();
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      router.push(`/subjects?search=${encodeURIComponent(searchQuery.trim())}`);
    }
  };

  const navLinks = [
    { name: 'Discover', href: '/dashboard', icon: Compass },
    { name: 'Subjects', href: '/subjects', icon: BookOpen },
    { name: 'Analytics', href: '/analytics', icon: BarChart3 },
  ];

  return (
    <header className="fixed top-0 left-0 right-0 w-full z-50 bg-surface-container-lowest border-b border-surface-container-high/60 transition-all">
      <div className="h-[72px] max-w-[1280px] mx-auto px-4 sm:px-8 flex items-center justify-between gap-6">
        
        {/* Brand Logo & Main Nav */}
        <div className="flex items-center gap-8">
          <Link href={user ? "/dashboard" : "/"} className="flex items-center gap-3 shrink-0 ring-offset-2 focus:outline-none focus:ring-2 focus:ring-primary rounded-lg">
            {/* Quaero Brand SVG Logo */}
            <svg className="h-8 w-auto" viewBox="0 0 160 40" fill="none" xmlns="http://www.w3.org/2000/svg">
              <rect x="2" y="4" width="32" height="32" rx="10" fill="#4338CA"/>
              <path d="M12 14C12 12.8954 12.8954 12 14 12H22C23.1046 12 24 12.8954 24 14V17C24 19.5 22 21 18 21V25" stroke="#FFFFFF" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"/>
              <circle cx="18" cy="28.5" r="1.5" fill="#14B8A6"/>
              <path d="M22 24L26 28" stroke="#14B8A6" strokeWidth="2.5" strokeLinecap="round"/>
              <text x="44" y="27" fontFamily="Inter, sans-serif" fontSize="22" fontWeight="800" fill="#4338CA" letterSpacing="-0.5">Quaero</text>
            </svg>
          </Link>

          {user && (
            <nav className="hidden md:flex items-center gap-1.5">
              {navLinks.map((link) => {
                const isActive = pathname === link.href || (link.href !== '/dashboard' && pathname.startsWith(link.href));
                return (
                  <Link
                    key={link.name}
                    href={link.href}
                    className={`px-4 py-2 rounded-full text-sm font-semibold transition-all duration-200 ${
                      isActive
                        ? 'bg-surface-container-high text-primary font-bold shadow-sm'
                        : 'text-on-surface-variant hover:bg-surface-container hover:text-on-surface'
                    }`}
                  >
                    {link.name}
                  </Link>
                );
              })}
            </nav>
          )}
        </div>

        {/* Right Section: Search, Notifications, Profile / Auth Buttons */}
        <div className="flex items-center gap-3 sm:gap-4">
          {user ? (
            <>
              {/* Search Bar */}
              <form onSubmit={handleSearch} className="relative hidden sm:block w-[220px] md:w-[280px]">
                <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-on-surface-variant w-4 h-4 pointer-events-none" />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search quizzes & topics..."
                  className="w-full h-10 pl-10 pr-4 bg-surface-container-low border border-surface-container-high/80 rounded-xl text-sm text-on-surface placeholder:text-outline focus:outline-none focus:ring-2 focus:ring-primary-container focus:bg-surface-container-lowest transition-all"
                />
              </form>

              {/* Notification icon */}
              <button
                type="button"
                aria-label="Notifications"
                className="relative p-2 rounded-full text-on-surface-variant hover:bg-surface-container hover:text-on-surface transition-colors focus:outline-none focus:ring-2 focus:ring-primary"
              >
                <Bell className="w-5 h-5" />
                <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-error rounded-full ring-2 ring-surface-container-lowest"></span>
              </button>

              {/* User Dropdown */}
              <div className="relative pl-1">
                <button
                  type="button"
                  onClick={() => setDropdownOpen(!dropdownOpen)}
                  className="flex items-center gap-2 cursor-pointer group p-1.5 rounded-full hover:bg-surface-container transition-all focus:outline-none"
                >
                  <img
                    src={user.profile?.avatar_url || "https://lh3.googleusercontent.com/aida-public/AB6AXuBbQi7GSsypJl6kA7XYOnin0ySE7RDUw6Mfl5bAL54FqUnPsJ-WbIMpKyQie3ZlfXir6tIvgDkKowUbacW0OqrsjFlXMR9azJqZRLCHo_uYJ7Jv_KYCYzOThMghHksQhuTZNr1CvI5On3DyeDkNyvoQGRIHmH6etCMRQ6ben6uf1qRWGwOGVRbi7-PrR0GP5CX5MXTYRC0sDSB8ldocHfypx5jx_t-TufOUHsSo1345cx-OBrNkOzNt"}
                    alt={user.full_name || user.username}
                    className="w-8 h-8 rounded-full object-cover ring-1 ring-surface-container-high group-hover:ring-primary"
                  />
                  <span className="hidden lg:block text-sm font-semibold text-on-surface max-w-[120px] truncate">
                    {user.first_name || user.username}
                  </span>
                  <ChevronDown className="w-4 h-4 text-on-surface-variant group-hover:text-on-surface transition-colors" />
                </button>

                {/* Dropdown Menu */}
                {dropdownOpen && (
                  <>
                    <div className="fixed inset-0 z-40" onClick={() => setDropdownOpen(false)} />
                    <div className="absolute right-0 mt-2 w-56 bg-surface-container-lowest rounded-2xl shadow-xl border border-surface-container-high/60 py-2 z-50 text-sm animate-in fade-in slide-in-from-top-2 duration-150">
                      <div className="px-4 py-2.5 border-b border-surface-container-high/40">
                        <p className="font-semibold text-on-surface truncate">{user.full_name || user.username}</p>
                        <p className="text-xs text-on-surface-variant truncate">@{user.profile?.handle || user.username}</p>
                      </div>
                      <Link
                        href="/profile"
                        onClick={() => setDropdownOpen(false)}
                        className="flex items-center gap-2.5 px-4 py-2.5 text-on-surface hover:bg-surface-container-low transition-colors"
                      >
                        <UserIcon className="w-4 h-4 text-primary" />
                        <span>Profile</span>
                      </Link>
                      <Link
                        href="/settings"
                        onClick={() => setDropdownOpen(false)}
                        className="flex items-center gap-2.5 px-4 py-2.5 text-on-surface hover:bg-surface-container-low transition-colors"
                      >
                        <Settings className="w-4 h-4 text-outline" />
                        <span>Account Settings</span>
                      </Link>
                      <div className="my-1 border-t border-surface-container-high/40" />
                      <button
                        type="button"
                        onClick={async () => {
                          setDropdownOpen(false);
                          await logout();
                          router.push('/login');
                        }}
                        className="w-full flex items-center gap-2.5 px-4 py-2.5 text-error hover:bg-error-container/20 transition-colors"
                      >
                        <LogOut className="w-4 h-4" />
                        <span>Log Out</span>
                      </button>
                    </div>
                  </>
                )}
              </div>

              {/* Mobile Menu Toggle */}
              <button
                type="button"
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                className="md:hidden p-2 rounded-lg text-on-surface-variant hover:bg-surface-container"
              >
                {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
              </button>
            </>
          ) : (
            <div className="flex items-center gap-3">
              <Link
                href="/login"
                className="px-4 py-2 rounded-full text-sm font-semibold text-primary hover:bg-surface-container transition-colors"
              >
                Sign In
              </Link>
              <Link
                href="/register"
                className="px-5 py-2 rounded-full text-sm font-semibold bg-primary-container text-on-primary hover:bg-primary transition-all shadow-sm"
              >
                Get Started
              </Link>
            </div>
          )}
        </div>
      </div>

      {/* Mobile navigation slide-out */}
      {mobileMenuOpen && user && (
        <div className="md:hidden border-t border-surface-container-high bg-surface-container-lowest px-4 py-3 space-y-2">
          {navLinks.map((link) => (
            <Link
              key={link.name}
              href={link.href}
              onClick={() => setMobileMenuOpen(false)}
              className="flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-medium text-on-surface hover:bg-surface-container"
            >
              <link.icon className="w-4 h-4 text-primary" />
              <span>{link.name}</span>
            </Link>
          ))}
          <div className="pt-2 border-t border-surface-container-high/60">
            <form onSubmit={handleSearch} className="relative w-full">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-on-surface-variant w-4 h-4" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search topics..."
                className="w-full h-10 pl-10 pr-4 bg-surface-container-low border border-surface-container-high rounded-xl text-sm"
              />
            </form>
          </div>
        </div>
      )}
    </header>
  );
}
