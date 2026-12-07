// src/app/login/page.tsx
'use client';

import { Suspense, useState } from 'react';
import { useRouter } from 'next/navigation';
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

function VendorAuthInner() {
  const router = useRouter();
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
      // Persist any entered signup details (or sign in directly with Google)
      const res = await fetch('/api/v1/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          role: 'vendor',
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

      // If live Supabase Google OAuth is explicitly enabled, initiate OAuth redirect
      if (process.env.NEXT_PUBLIC_ENABLE_GOOGLE_OAUTH === 'true') {
        const supabase = createClient();
        const { error: oauthErr } = await supabase.auth.signInWithOAuth({
          provider: 'google',
          options: {
            redirectTo: `${window.location.origin}/auth/callback`,
          },
        });
        if (oauthErr) throw new Error(oauthErr.message);
        return;
      }

      router.push(payload.data.redirectTo || '/vendor/onboarding');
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
    <div className="min-h-[82vh] flex items-center justify-center px-4 py-12 bg-[#F7F7F5] bg-grid-pattern">
      <div className="max-w-4xl w-full bg-[#FFFFFF] rounded-[28px] border-2 border-[#0A0A0A] shadow-ink-lg overflow-hidden grid grid-cols-1 lg:grid-cols-12">
        {/* Left Atmospheric Visual Showcase */}
        <div className="lg:col-span-5 relative bg-[#0A0A0A] text-[#FFFFFF] p-7 sm:p-8 flex flex-col justify-between overflow-hidden min-h-[260px]">
          <img
            src="/images/hero-chennai-market.jpg"
            alt="Chennai Night Market"
            className="absolute inset-0 w-full h-full object-cover opacity-50"
          />
          <div
            className="absolute inset-0"
            style={{
              background:
                'linear-gradient(180deg, rgba(10,10,10,0.75) 0%, rgba(10,10,10,0.88) 100%)',
            }}
          />

          <div className="relative z-10 space-y-5">
            <div className="inline-flex items-center px-3.5 py-1.5 rounded-full bg-[#FFFFFF] border-2 border-[#0A0A0A] shadow-ink-sm">
              <img
                src="/brand/logo.png"
                alt="Event.updates"
                className="h-7 w-auto object-contain"
              />
            </div>

            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#D4FF00] text-[#0A0A0A] text-[10px] font-mono font-black uppercase tracking-wider">
              <MapPin className="w-3 h-3" />
              Chennai · Vendor Access
            </div>

            <h2 className="text-2xl sm:text-3xl font-black uppercase leading-[1.02] tracking-tight">
              Set Up Shop at{' '}
              <span className="text-[#D4FF00]">Chennai&apos;s Top Pop-Ups.</span>
            </h2>
          </div>

          <div className="relative z-10 space-y-2.5 pt-6 text-xs text-[#E5E5E0]">
            {[
              'College cultural fests & campus bazaars',
              'Weekend apartment community carnivals',
              'Direct stall booking & product showcase',
            ].map((item) => (
              <div key={item} className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-[#D4FF00] shrink-0" />
                <span>{item}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Right Sign Up / Google Login */}
        <div className="lg:col-span-7 p-7 sm:p-10 space-y-6 flex flex-col justify-center">
          <div className="grid grid-cols-2 gap-2 p-1.5 rounded-2xl bg-[#EFEFEB] border-2 border-[#0A0A0A]">
            <button
              type="button"
              onClick={() => {
                setMode('signup');
                setError(null);
              }}
              className={`py-2.5 rounded-xl text-xs font-extrabold transition-all cursor-pointer ${
                mode === 'signup'
                  ? 'bg-[#D4FF00] text-[#0A0A0A] border border-[#0A0A0A] shadow-ink-sm'
                  : 'text-[#5C5C66] hover:text-[#0A0A0A]'
              }`}
            >
              Vendor Sign Up
            </button>

            <button
              type="button"
              onClick={() => {
                setMode('login');
                setError(null);
              }}
              className={`py-2.5 rounded-xl text-xs font-extrabold transition-all cursor-pointer ${
                mode === 'login'
                  ? 'bg-[#0A0A0A] text-[#D4FF00] shadow-ink-sm'
                  : 'text-[#5C5C66] hover:text-[#0A0A0A]'
              }`}
            >
              Vendor Login
            </button>
          </div>

          {error && (
            <div className="p-3.5 rounded-xl bg-[#FFF2EF] border-2 border-[#FF3B1D] text-[#FF3B1D] text-xs font-bold flex items-start gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          {mode === 'signup' ? (
            <form onSubmit={handleSignUpSubmit} className="space-y-4">
              <div className="space-y-1">
                <h1 className="text-2xl sm:text-3xl font-black text-[#0A0A0A] tracking-tight">
                  Vendor Sign Up
                </h1>
                <p className="text-xs sm:text-sm text-[#5C5C66]">
                  Fill in your name, mobile number, and email, then continue with Google to enter your shop &amp; product details.
                </p>
              </div>

              <div>
                <label className="block text-xs font-extrabold text-[#0A0A0A] mb-1.5">
                  Full Name *
                </label>
                <div className="relative">
                  <User className="w-4 h-4 text-[#5C5C66] absolute left-3.5 top-3" />
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g. Karthik Subramanian"
                    className="w-full pl-10 pr-3.5 py-2.5 bg-[#F7F7F5] border-2 border-[#0A0A0A] rounded-xl text-xs font-semibold text-[#0A0A0A] focus:outline-none focus:bg-[#FFFFFF] focus:ring-2 focus:ring-[#D4FF00]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-extrabold text-[#0A0A0A] mb-1.5">
                  Mobile Number *
                </label>
                <div className="relative">
                  <Phone className="w-4 h-4 text-[#5C5C66] absolute left-3.5 top-3" />
                  <input
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+91 98765 43210"
                    className="w-full pl-10 pr-3.5 py-2.5 bg-[#F7F7F5] border-2 border-[#0A0A0A] rounded-xl text-xs font-semibold text-[#0A0A0A] focus:outline-none focus:bg-[#FFFFFF] focus:ring-2 focus:ring-[#D4FF00]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-extrabold text-[#0A0A0A] mb-1.5">
                  Email Address *
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-[#5C5C66] absolute left-3.5 top-3" />
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="brand@yourstudio.in"
                    className="w-full pl-10 pr-3.5 py-2.5 bg-[#F7F7F5] border-2 border-[#0A0A0A] rounded-xl text-xs font-semibold text-[#0A0A0A] focus:outline-none focus:bg-[#FFFFFF] focus:ring-2 focus:ring-[#D4FF00]"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-3.5 px-5 rounded-xl bg-[#FFFFFF] hover:bg-[#D4FF00] text-[#0A0A0A] border-2 border-[#0A0A0A] font-black text-xs sm:text-sm flex items-center justify-center gap-2.5 transition-colors shadow-ink-sm cursor-pointer disabled:opacity-50"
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
                <h1 className="text-2xl sm:text-3xl font-black text-[#0A0A0A] tracking-tight">
                  Vendor Login
                </h1>
                <p className="text-xs sm:text-sm text-[#5C5C66]">
                  Sign in with your Google account to access your vendor portal.
                </p>
              </div>

              <button
                type="button"
                disabled={loading}
                onClick={() => triggerGoogleFlow(false)}
                className="w-full py-4 px-5 rounded-xl bg-[#FFFFFF] hover:bg-[#D4FF00] text-[#0A0A0A] border-2 border-[#0A0A0A] font-black text-sm flex items-center justify-center gap-3 transition-colors shadow-ink cursor-pointer disabled:opacity-50"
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
        <div className="min-h-[70vh] flex items-center justify-center text-xs font-mono font-bold">
          Loading Event.updates...
        </div>
      }
    >
      <VendorAuthInner />
    </Suspense>
  );
}
