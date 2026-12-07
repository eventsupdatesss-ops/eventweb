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
  const isEventsActive = pathname.startsWith('/events');

  const vendorsHref =
    initialSession?.role === 'vendor' ? '/vendor' : '/login?role=vendor';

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
    <header className="sticky top-0 z-50 bg-[#0A0A0A] border-b border-[#FFFFFF]/15 overflow-hidden">
      {/* Night Market Photo Background */}
      <img
        src="/images/hero-chennai-market.jpg"
        alt=""
        aria-hidden="true"
        className="absolute inset-0 w-full h-full object-cover object-top pointer-events-none"
      />
      <div className="absolute inset-0 bg-[#0A0A0A]/55 backdrop-blur-[2px] pointer-events-none" />

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-20 sm:h-24">
          {/* Enlarged Left Circular/Pill Brand Crest */}
          <Link
            href="/"
            className="inline-flex items-center px-3 sm:px-4 py-1.5 sm:py-2 rounded-full bg-[#FFFFFF] border-2 border-[#0A0A0A] shadow-ink-sm hover:-translate-y-0.5 transition-transform"
          >
            <img
              src="/brand/logo.png"
              alt="Event.updates unleashed"
              className="h-9 sm:h-12 w-auto object-contain"
            />
          </Link>

          {/* Center Circular/Pill Navigation — ONLY Home, Vendors, Events */}
          <nav className="hidden md:flex items-center gap-1 px-2 py-1.5 rounded-full bg-[#FFFFFF]/95 border-2 border-[#0A0A0A] shadow-ink-sm text-xs font-bold">
            <Link
              href="/"
              className={`px-4 py-1.5 rounded-full transition-colors ${
                isHomeActive
                  ? 'bg-[#0A0A0A] text-[#FFFFFF]'
                  : 'text-[#0A0A0A] hover:bg-[#EFEFEB]'
              }`}
            >
              Home
            </Link>

            <Link
              href={vendorsHref}
              className={`px-4 py-1.5 rounded-full transition-colors ${
                isVendorsActive
                  ? 'bg-[#0A0A0A] text-[#FFFFFF]'
                  : 'text-[#0A0A0A] hover:bg-[#EFEFEB]'
              }`}
            >
              Vendors
            </Link>

            <Link
              href="/events"
              className={`px-4 py-1.5 rounded-full transition-colors ${
                isEventsActive
                  ? 'bg-[#0A0A0A] text-[#FFFFFF]'
                  : 'text-[#0A0A0A] hover:bg-[#EFEFEB]'
              }`}
            >
              Events
            </Link>
          </nav>

          {/* Right Circular/Pill Action */}
          <div className="hidden md:flex items-center gap-2.5">
            <div className="-rotate-1 hover:rotate-0 transition-transform inline-flex items-center gap-2 bg-[#FFFFFF]/95 border-2 border-[#0A0A0A] rounded-full p-1 pl-3.5 shadow-ink-sm">
              <span className="text-[11px] font-bold text-[#0A0A0A]">
                {initialSession ? initialSession.name : 'chennai.live'}
              </span>
              <Link
                href={vendorsHref}
                className="inline-flex items-center gap-1 px-3.5 py-1.5 rounded-full bg-[#D4FF00] hover:bg-[#0A0A0A] text-[#0A0A0A] hover:text-[#D4FF00] border border-[#0A0A0A] text-[11px] font-extrabold transition-colors"
              >
                Book a stall
                <ArrowUpRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            {initialSession && (
              <button
                onClick={handleLogout}
                disabled={loggingOut}
                title="Sign Out"
                className="p-2 rounded-full border-2 border-[#0A0A0A] bg-[#FFFFFF] hover:bg-[#FFF2EF] hover:text-[#FF3B1D] text-[#0A0A0A] transition-colors shadow-ink-sm cursor-pointer"
              >
                <LogOut className="w-4 h-4" />
              </button>
            )}
          </div>

          {/* Mobile Menu Toggle */}
          <div className="flex md:hidden">
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2.5 rounded-full border-2 border-[#0A0A0A] bg-[#FFFFFF] text-[#0A0A0A] shadow-ink-sm"
              aria-label="Toggle Navigation Menu"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu Dropdown */}
      {mobileMenuOpen && (
        <div className="relative z-10 md:hidden border-t-2 border-[#0A0A0A] bg-[#FFFFFF] px-4 pt-4 pb-6 space-y-2">
          <Link
            href="/"
            onClick={() => setMobileMenuOpen(false)}
            className="block px-4 py-2.5 rounded-full text-sm font-bold text-[#0A0A0A] hover:bg-[#EFEFEB]"
          >
            Home
          </Link>
          <Link
            href={vendorsHref}
            onClick={() => setMobileMenuOpen(false)}
            className="block px-4 py-2.5 rounded-full text-sm font-bold text-[#0A0A0A] hover:bg-[#EFEFEB]"
          >
            Vendors
          </Link>
          <Link
            href="/events"
            onClick={() => setMobileMenuOpen(false)}
            className="block px-4 py-2.5 rounded-full text-sm font-bold text-[#0A0A0A] hover:bg-[#EFEFEB]"
          >
            Events
          </Link>

          <div className="pt-3 border-t border-[#E5E5E0] flex flex-col gap-2">
            <Link
              href={vendorsHref}
              onClick={() => setMobileMenuOpen(false)}
              className="w-full text-center py-3 rounded-full text-xs font-extrabold bg-[#D4FF00] text-[#0A0A0A] border-2 border-[#0A0A0A] shadow-ink-sm"
            >
              Book a stall ↗
            </Link>
            {initialSession && (
              <button
                onClick={() => {
                  setMobileMenuOpen(false);
                  handleLogout();
                }}
                className="w-full py-2.5 rounded-full text-xs font-bold bg-[#FFFFFF] text-[#0A0A0A] border border-[#0A0A0A]"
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
