// src/components/admin/SuriyabLoginClient.tsx
'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { ShieldCheck, Mail, Lock, ArrowRight, Loader2, AlertCircle, Sparkles } from 'lucide-react';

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
    <div className="min-h-[82vh] flex items-center justify-center px-4 py-12 bg-grid-pattern">
      <div className="max-w-md w-full bg-[#FFFFFF] rounded-3xl border-2 border-[#0A0A0A] shadow-ink-lg overflow-hidden">
        <div className="bg-[#0A0A0A] px-6 py-5 flex items-center justify-between border-b-2 border-[#0A0A0A]">
          <div className="bg-[#FFFFFF] px-3 py-1.5 rounded-xl border border-[#D4FF00]">
            <img src="/brand/logo.png" alt="Event.updates" className="h-7 w-auto object-contain" />
          </div>
          <span className="inline-flex items-center gap-1.5 text-[10px] font-mono font-bold uppercase tracking-widest text-[#D4FF00]">
            <ShieldCheck className="w-3.5 h-3.5" />
            ADMIN ACCESS
          </span>
        </div>

        <div className="p-6 sm:p-8 space-y-5">
          <div className="space-y-1">
            <h1 className="text-2xl font-black text-[#0A0A0A] tracking-tight">
              Admin Portal Sign-In
            </h1>
            <p className="text-xs text-[#5C5C66]">
              Sign in to review vendor registrations, Aadhaar uploads, product catalogs, and Chennai event listings.
            </p>
          </div>

          {error && (
            <div className="p-3.5 rounded-xl bg-[#FFF2EF] border-2 border-[#FF3B1D] text-[#FF3B1D] text-xs font-bold flex items-start gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleAdminLogin} className="space-y-4">
            <div>
              <label className="block text-xs font-extrabold text-[#0A0A0A] mb-1.5">
                Administrator Email *
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-[#5C5C66] absolute left-3.5 top-3" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="admin@event.updates"
                  className="w-full pl-10 pr-3.5 py-2.5 bg-[#F7F7F5] border-2 border-[#0A0A0A] rounded-xl text-xs font-medium text-[#0A0A0A] focus:outline-none focus:bg-[#FFFFFF]"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-extrabold text-[#0A0A0A] mb-1.5">
                Password *
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-[#5C5C66] absolute left-3.5 top-3" />
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter admin password"
                  className="w-full pl-10 pr-3.5 py-2.5 bg-[#F7F7F5] border-2 border-[#0A0A0A] rounded-xl text-xs font-medium text-[#0A0A0A] focus:outline-none focus:bg-[#FFFFFF]"
                />
              </div>
              <p className="text-[11px] font-mono text-[#5C5C66] mt-1.5">
                Default: <strong className="text-[#0A0A0A]">admin@event.updates</strong> /{' '}
                <strong className="text-[#0A0A0A]">eventupdates-admin</strong>
              </p>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3.5 px-4 rounded-xl bg-[#0A0A0A] hover:bg-[#D4FF00] text-[#FFFFFF] hover:text-[#0A0A0A] border-2 border-[#0A0A0A] font-extrabold text-xs flex items-center justify-center gap-2 transition-all shadow-ink-sm cursor-pointer disabled:opacity-50"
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

          <div className="pt-3 border-t border-[#E0E0DA]">
            <button
              type="button"
              disabled={loading}
              onClick={handleDemoAdmin}
              className="w-full py-2.5 px-3.5 rounded-xl bg-[#F7F7F5] hover:bg-[#D4FF00] border border-[#0A0A0A] text-xs font-bold text-[#0A0A0A] flex items-center justify-between transition-colors cursor-pointer"
            >
              <span className="inline-flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5" />
                Quick Admin Access
              </span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

