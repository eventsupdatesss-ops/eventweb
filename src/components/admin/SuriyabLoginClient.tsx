// src/components/admin/SuriyabLoginClient.tsx
'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { ShieldCheck, Mail, Lock, ArrowRight, Loader2, AlertCircle, Sparkles } from 'lucide-react';
import { SilkPortalShell } from '@/components/portal/SilkPortalShell';

export function SuriyabLoginClient() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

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

  async function handleDemoAdmin() {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch('/api/v1/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ role: 'admin', demo: true }),
      });
      const payload = await res.json();
      if (!res.ok) throw new Error(payload.error?.message || 'Sign in failed');
      router.push('/admin');
      router.refresh();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Sign in failed');
    } finally {
      setLoading(false);
    }
  }

  return (
    <SilkPortalShell>
      <div className="min-h-[82vh] flex items-center justify-center px-4 py-12">
        <div className="max-w-md w-full bg-[#050507]/95 backdrop-blur-xl border border-[#DDB24A]/35 shadow-[0_24px_60px_rgba(0,0,0,0.9)] rounded-3xl overflow-hidden">
          <div className="bg-gradient-to-r from-[#0E0E12] to-[#000000] px-6 py-5 flex items-center justify-between border-b border-[#DDB24A]/30">
            <div className="bg-[#FFFFFF] px-3 py-1.5 rounded-full border-2 border-[#DDB24A]">
              <img src="/brand/logo.png" alt="Event.updates" className="h-7 w-auto object-contain" />
            </div>
            <span className="inline-flex items-center gap-1.5 text-[10px] font-mono font-bold uppercase tracking-widest text-[#DDB24A]">
              <ShieldCheck className="w-3.5 h-3.5" />
              ADMIN ACCESS
            </span>
          </div>

          <div className="p-6 sm:p-8 space-y-5">
            <div className="space-y-1">
              <h1 className="text-2xl font-black text-[#FFFFFF] tracking-tight">
                Admin Portal{' '}
                <span className="text-gold-gradient">
                  Sign-In
                </span>
              </h1>
              <p className="text-xs text-[#B8C4E0]">
                Sign in to review vendor registrations, Aadhaar uploads, product catalogs, and Chennai event listings.
              </p>
            </div>

            {error && (
              <div className="p-3.5 rounded-xl bg-red-500/15 border border-red-400/40 text-red-200 text-xs font-bold flex items-start gap-2">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{error}</span>
              </div>
            )}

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
                    className="w-full pl-10 pr-3.5 py-2.5 bg-[#000000]/85 border border-[#DDB24A]/35 rounded-xl text-xs font-medium text-[#FFFFFF] placeholder-[#7D8BB2] focus:outline-none focus:border-[#DDB24A]"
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
                    className="w-full pl-10 pr-3.5 py-2.5 bg-[#000000]/85 border border-[#DDB24A]/35 rounded-xl text-xs font-medium text-[#FFFFFF] placeholder-[#7D8BB2] focus:outline-none focus:border-[#DDB24A]"
                  />
                </div>
                <p className="text-[11px] font-mono text-[#B8C4E0] mt-1.5">
                  Default: <strong className="text-[#F7E3A8]">admin@event.updates</strong> /{' '}
                  <strong className="text-[#F7E3A8]">eventupdates-admin</strong>
                </p>
              </div>

              <button
                type="submit"
                disabled={loading}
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

            <div className="pt-3 border-t border-[#DDB24A]/20">
              <button
                type="button"
                disabled={loading}
                onClick={handleDemoAdmin}
                className="w-full py-2.5 px-4 rounded-full bg-[#0A0A0E]/90 border border-[#DDB24A]/30 hover:border-[#DDB24A] text-xs font-bold text-[#F7E3A8] flex items-center justify-between transition-colors cursor-pointer"
              >
                <span className="inline-flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-[#DDB24A]" />
                  Quick Admin Access
                </span>
                <ArrowRight className="w-3.5 h-3.5 text-[#DDB24A]" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </SilkPortalShell>
  );
}

