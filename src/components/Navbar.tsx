// src/components/Navbar.tsx
'use client';

import Link from 'next/link';
import { useState } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import type { SessionUser } from '@/lib/auth';
import { Menu, X, ArrowUpRight, LogOut } from 'lucide-react';

export function Navbar({ initialSession }: { initialSession: SessionUser | null }) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);
  const pathname = usePathname();
  const router = useRouter();

  const isHomeActive = pathname === '/';
  const isVendorsActive = pathname.startsWith('/vendor');
  const isOrganizersActive = pathname.startsWith('/organizer');
  const isEventsActive = pathname.startsWith('/events');

  const vendorsHref =
    initialSession?.role === 'vendor' ? '/vendor' : '/vendor/login';
  const organizersHref =
    initialSession?.role === 'organizer' || initialSession?.role === 'admin'
      ? '/organizer'
      : '/organizer/login';

  async function handleLogout() {
    setLoggingOut(true);
    try {
      await fetch('/api/v1/auth/logout', { method: 'POST' });
      router.push('/');
      router.refresh();
    } finally {
      setLoggingOut(false);
    }
  }

  return (
    <header className="fixed top-0 left-0 right-0 z-50 bg-transparent pointer-events-none">
      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-20 sm:h-24">
          {/* Enlarged Left Circular/Pill Brand Crest */}
          <Link
            href="/"
            className="pointer-events-auto inline-flex items-center px-3.5 py-1.5 sm:px-4 sm:py-2 rounded-full bg-gradient-to-r from-[#F7E3A8] via-[#DDB24A] to-[#B98B2A] border-2 border-[#02040A]/80 ring-1 ring-[#DDB24A]/70 shadow-[0_12px_30px_-6px_rgba(0,0,0,0.8),0_0_22px_rgba(221,178,74,0.38)] hover:-translate-y-0.5 transition-all"
          >
            <img
              src="/brand/logo.png"
              alt="Event.updates unleashed"
              className="h-9 sm:h-12 w-auto object-contain"
            />
          </Link>

          {/* Center Pill Navigation — Home, Vendors, Organizers, Events */}
          <nav className="pointer-events-auto hidden md:flex items-center gap-1 px-2 py-1.5 rounded-full silk-glass-card ring-1 ring-[#DDB24A]/20 text-xs font-bold">
            <Link
              href="/"
              className={`px-4 py-1.5 rounded-full transition-all ${
                isHomeActive
                  ? 'btn-gold-silk font-black'
                  : 'text-[#F7E3A8] hover:text-[#FFFFFF] hover:bg-[#DDB24A]/15'
              }`}
            >
              Home
            </Link>

            <Link
              href={vendorsHref}
              className={`px-4 py-1.5 rounded-full transition-all ${
                isVendorsActive
                  ? 'btn-gold-silk font-black'
                  : 'text-[#F7E3A8] hover:text-[#FFFFFF] hover:bg-[#DDB24A]/15'
              }`}
            >
              Vendors
            </Link>

            <Link
              href={organizersHref}
              className={`px-4 py-1.5 rounded-full transition-all ${
                isOrganizersActive
                  ? 'btn-gold-silk font-black'
                  : 'text-[#F7E3A8] hover:text-[#FFFFFF] hover:bg-[#DDB24A]/15'
              }`}
            >
              Organizers
            </Link>

            <Link
              href="/events"
              className={`px-4 py-1.5 rounded-full transition-all ${
                isEventsActive
                  ? 'btn-gold-silk font-black'
                  : 'text-[#F7E3A8] hover:text-[#FFFFFF] hover:bg-[#DDB24A]/15'
              }`}
            >
              Events
            </Link>
          </nav>

          {/* Right Pill Action */}
          <div className="pointer-events-auto hidden md:flex items-center gap-2.5">
            <div className="-rotate-1 hover:rotate-0 transition-transform inline-flex items-center gap-2 silk-glass-card rounded-full p-1 pl-3.5">
              <span className="text-[11px] font-bold text-[#F7E3A8]">
                {initialSession ? initialSession.name : 'chennai.live'}
              </span>
              <Link
                href={initialSession?.role === 'organizer' ? '/organizer' : vendorsHref}
                className="inline-flex items-center gap-1 px-3.5 py-1.5 rounded-full btn-gold-silk text-[11px] font-black transition-all"
              >
                {initialSession?.role === 'organizer' ? 'Manage Stalls' : 'Book a stall'}
                <ArrowUpRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            {initialSession && (
              <button
                onClick={handleLogout}
                disabled={loggingOut}
                title="Sign Out"
                className="p-2.5 rounded-full silk-glass-card hover:border-[#DDB24A] text-[#DDB24A] hover:text-[#F7E3A8] transition-colors cursor-pointer"
              >
                <LogOut className="w-4 h-4" />
              </button>
            )}
          </div>

          {/* Mobile Menu Toggle */}
          <div className="pointer-events-auto flex md:hidden">
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2.5 rounded-full silk-glass-card text-[#DDB24A] hover:text-[#F7E3A8] transition-colors cursor-pointer"
              aria-label="Toggle Navigation Menu"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu Dropdown */}
      {mobileMenuOpen && (
        <div className="pointer-events-auto relative z-10 md:hidden mx-4 mt-1 rounded-3xl silk-glass-card px-4 pt-4 pb-6 space-y-2">
          <Link
            href="/"
            onClick={() => setMobileMenuOpen(false)}
            className="block px-4 py-2.5 rounded-full text-sm font-bold text-[#F7E3A8] hover:bg-[#DDB24A]/15"
          >
            Home
          </Link>
          <Link
            href={vendorsHref}
            onClick={() => setMobileMenuOpen(false)}
            className="block px-4 py-2.5 rounded-full text-sm font-bold text-[#F7E3A8] hover:bg-[#DDB24A]/15"
          >
            Vendors
          </Link>
          <Link
            href={organizersHref}
            onClick={() => setMobileMenuOpen(false)}
            className="block px-4 py-2.5 rounded-full text-sm font-bold text-[#F7E3A8] hover:bg-[#DDB24A]/15"
          >
            Organizers
          </Link>
          <Link
            href="/events"
            onClick={() => setMobileMenuOpen(false)}
            className="block px-4 py-2.5 rounded-full text-sm font-bold text-[#F7E3A8] hover:bg-[#DDB24A]/15"
          >
            Events
          </Link>

          <div className="pt-3 border-t border-[#DDB24A]/25 flex flex-col gap-2">
            <Link
              href={vendorsHref}
              onClick={() => setMobileMenuOpen(false)}
              className="w-full text-center py-3 rounded-full text-xs font-black btn-gold-silk"
            >
              Book a stall ↗
            </Link>
            <Link
              href={organizersHref}
              onClick={() => setMobileMenuOpen(false)}
              className="w-full text-center py-3 rounded-full text-xs font-extrabold silk-glass-soft text-[#F7E3A8] hover:border-[#DDB24A]"
            >
              Organizer Dashboard ↗
            </Link>
            {initialSession && (
              <button
                onClick={() => {
                  setMobileMenuOpen(false);
                  handleLogout();
                }}
                className="w-full py-2.5 rounded-full text-xs font-bold bg-red-500/15 border border-red-400/40 text-red-200"
              >
                Sign Out ({initialSession.email})
              </button>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
