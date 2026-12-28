// src/components/admin/SuriyabLoginClient.tsx
'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { ShieldCheck, Mail, Lock, ArrowRight, Loader2, AlertCircle } from 'lucide-react';
import { SilkPortalShell } from '@/components/portal/SilkPortalShell';
import { GoogleLogo } from '@/components/auth/GoogleLogo';
import { createClient } from '@/lib/supabase/client';

export function SuriyabLoginClient() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const err = params.get('error');
    if (err === 'unauthorized_admin') {
      setError('Access denied. This Google account is not authorized for Admin access.');
    } else if (err === 'google_auth_failed') {
      setError('Google sign-in could not be completed. Please try again.');
    }
  }, []);

  async function handleAdminLogin(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const res = await fetch('/api/v1/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ role: 'admin', email, password }),
      });
      const payload = await res.json();
      if (!res.ok) {
        throw new Error(payload.error?.message || 'Invalid credentials');
      }
      router.push('/admin');
      router.refresh();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Unable to sign in');
    } finally {
      setLoading(false);
    }
  }

  async function handleGoogleAdminSignIn() {
    setGoogleLoading(true);
    setError(null);
    try {
      const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
      const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
      if (!supabaseUrl || !supabaseKey) {
        throw new Error('Google Sign-In requires Supabase configuration.');
      }

      try {
        const settingsRes = await fetch(`${supabaseUrl}/auth/v1/settings`, {
          headers: { apikey: supabaseKey },
        });
        if (settingsRes.ok) {
          const settings = (await settingsRes.json()) as {
            external?: Record<string, boolean>;
          };
          if (settings.external && settings.external.google === false) {
            throw new Error(
              'Google OAuth is not configured in Supabase yet. In Supabase Dashboard -> Authentication -> Providers -> Google, enable Google and add your Google Client ID & Client Secret (or sign in below with your admin email & password).'
            );
          }
        }
      } catch (checkErr: unknown) {
        if (checkErr instanceof Error && checkErr.message.includes('Google OAuth')) {
          throw checkErr;
        }
      }

      const supabase = createClient();
      const { error: oauthErr } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: {
          redirectTo: `${window.location.origin}/auth/callback?role=admin`,
        },
      });
      if (oauthErr) {
        throw new Error(oauthErr.message);
      }
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Google sign-in failed');
      setGoogleLoading(false);
    }
  }

  return (
    <SilkPortalShell>
      <div className="min-h-[82vh] flex items-center justify-center px-4 py-12">
        <div className="max-w-md w-full bg-gradient-to-br from-[#0B1F5B]/82 via-[#040919]/92 to-[#02040A]/96 backdrop-blur-2xl border border-[#DDB24A]/45 shadow-[0_24px_65px_rgba(0,0,0,0.92),0_0_32px_rgba(11,31,91,0.45)] rounded-[28px] overflow-hidden">
          <div className="bg-gradient-to-r from-[#0B1F5B]/65 to-[#02040A]/95 px-6 py-5 flex items-center justify-between border-b border-[#DDB24A]/30">
            <div className="inline-flex items-center">
              <img
                src="/brand/logo.png"
                alt="Events Update"
                className="h-10 w-auto object-contain drop-shadow-[0_2px_12px_rgba(221,178,74,0.35)]"
              />
            </div>
            <span className="inline-flex items-center gap-1.5 text-[10px] font-mono font-bold uppercase tracking-widest text-[#DDB24A]">
              <ShieldCheck className="w-3.5 h-3.5" />
              ADMIN ACCESS
            </span>
          </div>

          <div className="p-6 sm:p-8 space-y-5">
            <div className="space-y-1">
              <h1 className="text-2xl font-black text-[#FFFFFF] tracking-tight">
                Admin{' '}
                <span className="text-gold-gradient">Sign-In</span>
              </h1>
              <p className="text-xs text-[#C8D3EE]">
                Authorized Event.updates administrators only.
              </p>
            </div>

            {error && (
              <div className="p-3.5 rounded-xl bg-red-500/15 border border-red-400/40 text-red-200 text-xs font-bold flex items-start gap-2">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{error}</span>
              </div>
            )}

            {/* Sign in with Google */}
            <button
              type="button"
              disabled={loading || googleLoading}
              onClick={handleGoogleAdminSignIn}
              className="w-full py-3.5 px-4 rounded-full bg-[#FFFFFF] hover:bg-[#F7E3A8] text-[#07143D] font-black text-xs flex items-center justify-center gap-2.5 shadow-lg transition-all cursor-pointer disabled:opacity-50"
            >
              {googleLoading ? (
                <Loader2 className="w-4 h-4 animate-spin text-[#07143D]" />
              ) : (
                <GoogleLogo />
              )}
              <span>{googleLoading ? 'Redirecting to Google...' : 'Sign in with Google'}</span>
            </button>

            <div className="relative flex items-center py-1">
              <div className="flex-grow border-t border-[#DDB24A]/20" />
              <span className="px-3 text-[10px] font-mono uppercase tracking-widest text-[#9FB0D8]">
                or email &amp; password
              </span>
              <div className="flex-grow border-t border-[#DDB24A]/20" />
            </div>

            <form onSubmit={handleAdminLogin} className="space-y-4">
              <div>
                <label className="block text-xs font-extrabold text-[#DDB24A] mb-1.5">
                  Administrator Email *
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-[#DDB24A] absolute left-3.5 top-3" />
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="admin@event.updates"
                    className="w-full pl-10 pr-3.5 py-2.5 bg-[#040A1E]/85 border border-[#DDB24A]/35 rounded-xl text-xs font-medium text-[#FFFFFF] placeholder-[#7D8BB2] focus:outline-none focus:border-[#DDB24A]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-extrabold text-[#DDB24A] mb-1.5">
                  Password *
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-[#DDB24A] absolute left-3.5 top-3" />
                  <input
                    type="password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter admin password"
                    className="w-full pl-10 pr-3.5 py-2.5 bg-[#040A1E]/85 border border-[#DDB24A]/35 rounded-xl text-xs font-medium text-[#FFFFFF] placeholder-[#7D8BB2] focus:outline-none focus:border-[#DDB24A]"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={loading || googleLoading}
                className="w-full py-3.5 px-4 rounded-full btn-gold-silk font-black text-xs flex items-center justify-center gap-2 transition-all cursor-pointer disabled:opacity-50"
              >
                {loading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Verifying...
                  </>
                ) : (
                  <>
                    Enter Admin Dashboard
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>
            </form>
          </div>
        </div>
      </div>
    </SilkPortalShell>
  );
}
