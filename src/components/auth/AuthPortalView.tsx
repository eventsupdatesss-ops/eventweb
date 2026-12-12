// src/components/auth/AuthPortalView.tsx
'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  Mail,
  Phone,
  User,
  Loader2,
  AlertCircle,
  MapPin,
  ArrowRight,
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

export function AuthPortalView({ role }: { role: 'vendor' | 'organizer' }) {
  const router = useRouter();
  const [mode, setMode] = useState<'login' | 'signup'>('login');
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const isOrganizer = role === 'organizer';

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
        payload.data.redirectTo || (isOrganizer ? '/organizer' : '/vendor/onboarding')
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
    <div className="relative z-20 -mt-24 min-h-screen w-full overflow-hidden bg-[#02040A] flex items-center justify-center px-3.5 sm:px-6 pt-24 sm:pt-28 pb-10 sm:pb-14">
      {/* Generated Black, Royal Blue & Gold Layered Curve Background */}
      <img
        src="/images/login-silk-bg.jpg"
        alt=""
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 h-full w-full object-cover object-center opacity-95"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#02040A]/50 via-[#02040A]/20 to-[#02040A]/75"
      />

      {/* Royal Blue, Black & Gold Login Box Matching Background */}
      <div className="relative z-10 max-w-4xl w-full bg-gradient-to-br from-[#0B1F5B]/82 via-[#040919]/92 to-[#02040A]/96 backdrop-blur-2xl border border-[#DDB24A]/45 shadow-[0_24px_65px_rgba(0,0,0,0.92),0_0_32px_rgba(11,31,91,0.45)] rounded-2xl sm:rounded-[28px] overflow-hidden grid grid-cols-1 lg:grid-cols-12">
        {/* Photo / Brand Panel (Left on Vendor, Right on Organizer) */}
        <div
          className={`lg:col-span-5 relative bg-gradient-to-br from-[#0F2A7A]/78 via-[#07143D]/90 to-[#02040A]/96 text-[#FFFFFF] p-5 sm:p-8 flex flex-col justify-between overflow-hidden min-h-[190px] sm:min-h-[240px] border-b lg:border-b-0 border-[#DDB24A]/30 ${
            isOrganizer ? 'lg:order-2 lg:border-l lg:items-end lg:text-right' : 'lg:order-1 lg:border-r'
          }`}
        >
          <img
            src={isOrganizer ? '/images/event-apartment-mela.jpg' : '/images/vendor-selling-stall.jpg'}
            alt="Chennai Pop-Up Market"
            className="absolute inset-0 w-full h-full object-cover opacity-30"
          />
          <div
            className={`relative z-10 space-y-4 sm:space-y-5 flex flex-col ${
              isOrganizer ? 'lg:items-end' : 'items-start'
            }`}
          >
            <div className="inline-flex items-center px-3 py-1 sm:px-3.5 sm:py-1.5 rounded-full bg-[#FFFFFF] border-2 border-[#DDB24A] shadow-lg">
              <img src="/brand/logo.png" alt="Event.updates" className="h-6 sm:h-7 w-auto" />
            </div>

            <h2 className="text-xl sm:text-3xl font-black leading-tight tracking-tight text-[#FFFFFF]">
              {isOrganizer ? (
                <>
                  Host Pop-Ups &amp;{' '}
                  <span className="text-gold-gradient">Manage Stalls</span>
                </>
              ) : (
                <>
                  Book Stalls Across{' '}
                  <span className="text-gold-gradient">Chennai</span>
                </>
              )}
            </h2>
          </div>

          <div className="relative z-10 pt-6">
            <div
              className={`flex items-center gap-2 text-xs text-[#DDB24A] font-bold ${
                isOrganizer ? 'lg:justify-end' : ''
              }`}
            >
              <MapPin className="w-3.5 h-3.5 shrink-0" />
              <span>Colleges · Apartments · Tech Parks · Fleas</span>
            </div>
          </div>
        </div>

        {/* Form Panel */}
        <div
          className={`lg:col-span-7 p-5 sm:p-10 space-y-5 flex flex-col justify-center ${
            isOrganizer ? 'lg:order-1' : 'lg:order-2'
          }`}
        >
          {error && (
            <div className="p-3.5 rounded-xl bg-red-500/15 border border-red-400/40 text-red-200 text-xs font-bold flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {mode === 'login' ? (
            <div className="space-y-6 py-2">
              <div className="space-y-1.5">
                <h1 className="text-2xl sm:text-3xl font-black text-gold-gradient tracking-tight">
                  {isOrganizer ? 'Organizer' : 'Vendor'}
                </h1>
                <p className="text-xs sm:text-sm text-[#C8D3EE]">
                  Continue with your Google account.
                </p>
              </div>

              <button
                type="button"
                disabled={loading}
                onClick={() => triggerGoogleFlow(false)}
                className="w-full py-4 px-5 rounded-full btn-gold-silk font-black text-sm flex items-center justify-center gap-3 transition-all cursor-pointer disabled:opacity-50"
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

              <div className="pt-4 border-t border-[#DDB24A]/25 flex flex-wrap items-center justify-between gap-2 text-xs text-[#C8D3EE]">
                <span>New user?</span>
                <button
                  type="button"
                  onClick={() => {
                    setMode('signup');
                    setError(null);
                  }}
                  className="inline-flex items-center gap-1 font-bold text-[#DDB24A] hover:text-[#F7E3A8] transition-colors cursor-pointer"
                >
                  <span>Sign up</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSignUpSubmit} className="space-y-4">
              <div className="space-y-1">
                <h1 className="text-2xl sm:text-3xl font-black text-gold-gradient tracking-tight">
                  {isOrganizer ? 'Organizer' : 'Vendor'}
                </h1>
                <p className="text-xs text-[#C8D3EE]">
                  Enter your details, then continue with Google.
                </p>
              </div>

              <div>
                <label className="block text-xs font-extrabold text-[#DDB24A] mb-1.5">
                  Full Name *
                </label>
                <div className="relative">
                  <User className="w-4 h-4 text-[#DDB24A] absolute left-3.5 top-3" />
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g. Karthik Subramanian"
                    className="w-full pl-10 pr-3.5 py-2.5 bg-[#040A1E]/80 border border-[#DDB24A]/35 rounded-xl text-xs font-semibold text-[#FFFFFF] placeholder-[#7D8BB2] focus:outline-none focus:border-[#DDB24A]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-extrabold text-[#DDB24A] mb-1.5">
                  Mobile Number *
                </label>
                <div className="relative">
                  <Phone className="w-4 h-4 text-[#DDB24A] absolute left-3.5 top-3" />
                  <input
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+91 86108 73714"
                    className="w-full pl-10 pr-3.5 py-2.5 bg-[#040A1E]/80 border border-[#DDB24A]/35 rounded-xl text-xs font-semibold text-[#FFFFFF] placeholder-[#7D8BB2] focus:outline-none focus:border-[#DDB24A]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-extrabold text-[#DDB24A] mb-1.5">
                  Email Address *
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-[#DDB24A] absolute left-3.5 top-3" />
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="brand@yourstudio.in"
                    className="w-full pl-10 pr-3.5 py-2.5 bg-[#040A1E]/80 border border-[#DDB24A]/35 rounded-xl text-xs font-semibold text-[#FFFFFF] placeholder-[#7D8BB2] focus:outline-none focus:border-[#DDB24A]"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-3.5 px-5 rounded-full btn-gold-silk font-black text-xs sm:text-sm flex items-center justify-center gap-2.5 transition-all cursor-pointer disabled:opacity-50"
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

              <div className="pt-3 border-t border-[#DDB24A]/25 flex flex-wrap items-center justify-between gap-2 text-xs text-[#C8D3EE]">
                <span>Already have an account?</span>
                <button
                  type="button"
                  onClick={() => {
                    setMode('login');
                    setError(null);
                  }}
                  className="inline-flex items-center gap-1 font-bold text-[#DDB24A] hover:text-[#F7E3A8] transition-colors cursor-pointer"
                >
                  <span>Back to Login</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
