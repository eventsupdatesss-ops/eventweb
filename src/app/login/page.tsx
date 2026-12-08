// src/app/login/page.tsx
'use client';

import { Suspense, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import {
  Mail,
  Phone,
  User,
  Loader2,
  AlertCircle,
  CheckCircle2,
  MapPin,
} from 'lucide-react';
import { createClient } from '@/lib/supabase/client';

function GoogleLogo() {
  return (
    <svg viewBox="0 0 24 24" className="w-4 h-4 shrink-0" aria-hidden="true">
      <path
        fill="#4285F4"
        d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
      />
      <path
        fill="#34A853"
        d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z"
      />
      <path
        fill="#FBBC05"
        d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z"
      />
      <path
        fill="#EA4335"
        d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z"
      />
    </svg>
  );
}

function PortalAuthInner() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const initialRole = searchParams.get('role') === 'organizer' ? 'organizer' : 'vendor';

  const [role, setRole] = useState<'vendor' | 'organizer'>(initialRole);
  const [mode, setMode] = useState<'signup' | 'login'>('signup');
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function triggerGoogleFlow(isSignUp: boolean) {
    setLoading(true);
    setError(null);

    try {
      const res = await fetch('/api/v1/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          role,
          mode: isSignUp ? 'signup' : 'login',
          provider: 'google',
          name: isSignUp ? name.trim() || undefined : undefined,
          phone: isSignUp ? phone.trim() || undefined : undefined,
          email: isSignUp ? email.trim() || undefined : undefined,
        }),
      });

      const payload = await res.json();
      if (!res.ok) {
        throw new Error(payload.error?.message || 'Sign in failed');
      }

      if (process.env.NEXT_PUBLIC_ENABLE_GOOGLE_OAUTH === 'true') {
        const supabase = createClient();
        const { error: oauthErr } = await supabase.auth.signInWithOAuth({
          provider: 'google',
          options: {
            redirectTo: `${window.location.origin}/auth/callback?role=${role}`,
          },
        });
        if (oauthErr) throw new Error(oauthErr.message);
        return;
      }

      router.push(
        payload.data.redirectTo || (role === 'organizer' ? '/organizer' : '/vendor/onboarding')
      );
      router.refresh();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Unable to continue');
      setLoading(false);
    }
  }

  function handleSignUpSubmit(e: React.FormEvent) {
    e.preventDefault();
    triggerGoogleFlow(true);
  }

  return (
    <div className="min-h-[85vh] flex items-center justify-center px-4 py-10 sm:py-12 bg-grid-pattern">
      <div className="max-w-4xl w-full bg-[#FFFFFF] rounded-[28px] border-2 border-[#0B1F5B] shadow-ink-lg overflow-hidden grid grid-cols-1 lg:grid-cols-12">
        {/* Left Brand Panel (Sapphire Blue + Antique Gold) */}
        <div className="lg:col-span-5 relative bg-[#0B1F5B] text-[#FFFFFF] p-7 sm:p-8 flex flex-col justify-between overflow-hidden min-h-[260px]">
          <img
            src="/images/event-college-fest.jpg"
            alt="Chennai Pop-Up Market"
            className="absolute inset-0 w-full h-full object-cover opacity-20"
          />
          <div className="relative z-10 space-y-4">
            <div className="inline-flex items-center px-3 py-1.5 rounded-full bg-[#FFFFFF] border-2 border-[#D6A63A]">
              <img src="/brand/logo.png" alt="Event.updates" className="h-7 w-auto" />
            </div>

            <h2 className="text-2xl sm:text-3xl font-black leading-tight tracking-tight">
              {role === 'organizer' ? (
                <>
                  Host Pop-Ups &amp; Manage{' '}
                  <span className="text-[#D6A63A]">Chennai Stalls</span>
                </>
              ) : (
                <>
                  Book Stalls Across{' '}
                  <span className="text-[#D6A63A]">Chennai&apos;s Best Crowds</span>
                </>
              )}
            </h2>

            <p className="text-xs text-[#D6DDF0] leading-relaxed">
              {role === 'organizer'
                ? 'Load your venue location, set stall counts & pricing, and issue verified digital passes to vendors.'
                : 'Sign up with your details and Google account to complete vendor KYC, upload products, and get stall passes.'}
            </p>
          </div>

          <div className="relative z-10 pt-6 space-y-2.5 text-xs">
            <div className="flex items-center gap-2 text-[#D6A63A] font-bold">
              <MapPin className="w-3.5 h-3.5 shrink-0" />
              <span>Colleges · Apartments · Tech Parks · Fleas</span>
            </div>
            {(role === 'organizer'
              ? [
                  'Load Venue Location & Address',
                  'Set Stall Counts & Pricing Tiers',
                  'Approve Vendors & Issue Digital Passes',
                ]
              : [
                  'Vendor KYC & Aadhaar Verification',
                  'Product List & Image Uploads',
                  'Digital Stall Passes from Organizers & Admin',
                ]
            ).map((item) => (
              <div key={item} className="flex items-center gap-2 text-[#FFFFFF]">
                <CheckCircle2 className="w-3.5 h-3.5 text-[#D6A63A] shrink-0" />
                <span>{item}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Right Form Panel */}
        <div className="lg:col-span-7 p-6 sm:p-10 space-y-5 flex flex-col justify-center">
          {/* Role Switcher: Vendor vs Organizer */}
          <div className="grid grid-cols-2 gap-2 p-1 rounded-xl bg-[#EEF1F9] border-2 border-[#0B1F5B]">
            <button
              type="button"
              onClick={() => {
                setRole('vendor');
                setError(null);
              }}
              className={`py-2 rounded-lg text-xs font-black transition-colors cursor-pointer ${
                role === 'vendor'
                  ? 'bg-[#0B1F5B] text-[#D6A63A]'
                  : 'text-[#0B1F5B] hover:bg-[#FFFFFF]'
              }`}
            >
              Vendor Portal
            </button>
            <button
              type="button"
              onClick={() => {
                setRole('organizer');
                setError(null);
              }}
              className={`py-2 rounded-lg text-xs font-black transition-colors cursor-pointer ${
                role === 'organizer'
                  ? 'bg-[#0B1F5B] text-[#D6A63A]'
                  : 'text-[#0B1F5B] hover:bg-[#FFFFFF]'
              }`}
            >
              Organizer Portal
            </button>
          </div>

          {/* Sign Up / Login Toggle */}
          <div className="grid grid-cols-2 gap-2 p-1.5 rounded-2xl bg-[#EEF1F9] border-2 border-[#0B1F5B]">
            <button
              type="button"
              onClick={() => {
                setMode('signup');
                setError(null);
              }}
              className={`py-2.5 rounded-xl text-xs font-extrabold transition-all cursor-pointer ${
                mode === 'signup'
                  ? 'bg-[#D6A63A] text-[#0B1F5B] shadow-ink-sm'
                  : 'text-[#5C657E] hover:text-[#0B1F5B]'
              }`}
            >
              Sign Up
            </button>
            <button
              type="button"
              onClick={() => {
                setMode('login');
                setError(null);
              }}
              className={`py-2.5 rounded-xl text-xs font-extrabold transition-all cursor-pointer ${
                mode === 'login'
                  ? 'bg-[#D6A63A] text-[#0B1F5B] shadow-ink-sm'
                  : 'text-[#5C657E] hover:text-[#0B1F5B]'
              }`}
            >
              Login
            </button>
          </div>

          {error && (
            <div className="p-3.5 rounded-xl bg-[#FEE2E2] border-2 border-[#991B1B] text-[#991B1B] text-xs font-bold flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {mode === 'signup' ? (
            <form onSubmit={handleSignUpSubmit} className="space-y-4">
              <div className="space-y-1">
                <h1 className="text-2xl font-black text-[#0B1F5B] tracking-tight">
                  {role === 'organizer' ? 'Organizer Sign Up' : 'Vendor Sign Up'}
                </h1>
                <p className="text-xs text-[#5C657E]">
                  Enter your name, mobile number, and email, then continue with Google.
                </p>
              </div>

              <div>
                <label className="block text-xs font-extrabold text-[#0B1F5B] mb-1.5">
                  Full Name *
                </label>
                <div className="relative">
                  <User className="w-4 h-4 text-[#5C657E] absolute left-3.5 top-3" />
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g. Karthik Subramanian"
                    className="w-full pl-10 pr-3.5 py-2.5 bg-[#EEF1F9] border-2 border-[#0B1F5B] rounded-xl text-xs font-semibold text-[#0B1F5B] focus:outline-none focus:bg-[#FFFFFF] focus:ring-2 focus:ring-[#D6A63A]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-extrabold text-[#0B1F5B] mb-1.5">
                  Mobile Number *
                </label>
                <div className="relative">
                  <Phone className="w-4 h-4 text-[#5C657E] absolute left-3.5 top-3" />
                  <input
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+91 86108 73714"
                    className="w-full pl-10 pr-3.5 py-2.5 bg-[#EEF1F9] border-2 border-[#0B1F5B] rounded-xl text-xs font-semibold text-[#0B1F5B] focus:outline-none focus:bg-[#FFFFFF] focus:ring-2 focus:ring-[#D6A63A]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-extrabold text-[#0B1F5B] mb-1.5">
                  Email Address *
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-[#5C657E] absolute left-3.5 top-3" />
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="brand@yourstudio.in"
                    className="w-full pl-10 pr-3.5 py-2.5 bg-[#EEF1F9] border-2 border-[#0B1F5B] rounded-xl text-xs font-semibold text-[#0B1F5B] focus:outline-none focus:bg-[#FFFFFF] focus:ring-2 focus:ring-[#D6A63A]"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-3.5 px-5 rounded-xl bg-[#0B1F5B] hover:bg-[#D6A63A] text-[#FFFFFF] hover:text-[#0B1F5B] border-2 border-[#0B1F5B] font-black text-xs sm:text-sm flex items-center justify-center gap-2.5 transition-colors shadow-ink-sm cursor-pointer disabled:opacity-50"
              >
                {loading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Continuing...
                  </>
                ) : (
                  <>
                    <GoogleLogo />
                    <span>Sign in with Google</span>
                  </>
                )}
              </button>
            </form>
          ) : (
            <div className="space-y-6 py-4">
              <div className="space-y-1.5">
                <h1 className="text-2xl sm:text-3xl font-black text-[#0B1F5B] tracking-tight">
                  {role === 'organizer' ? 'Organizer Login' : 'Vendor Login'}
                </h1>
                <p className="text-xs sm:text-sm text-[#5C657E]">
                  Sign in with your Google account to access your{' '}
                  {role === 'organizer' ? 'organizer' : 'vendor'} portal.
                </p>
              </div>

              <button
                type="button"
                disabled={loading}
                onClick={() => triggerGoogleFlow(false)}
                className="w-full py-4 px-5 rounded-xl bg-[#0B1F5B] hover:bg-[#D6A63A] text-[#FFFFFF] hover:text-[#0B1F5B] border-2 border-[#0B1F5B] font-black text-sm flex items-center justify-center gap-3 transition-colors shadow-ink cursor-pointer disabled:opacity-50"
              >
                {loading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Signing in...
                  </>
                ) : (
                  <>
                    <GoogleLogo />
                    <span>Sign in with Google</span>
                  </>
                )}
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-[70vh] flex items-center justify-center text-xs font-mono font-bold text-[#0B1F5B]">
          Loading Event.updates...
        </div>
      }
    >
      <PortalAuthInner />
    </Suspense>
  );
}
