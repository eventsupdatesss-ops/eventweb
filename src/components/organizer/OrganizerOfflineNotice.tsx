// src/components/organizer/OrganizerOfflineNotice.tsx
import Link from 'next/link';
import { PauseCircle, ArrowRight, Store, Home } from 'lucide-react';

export function OrganizerOfflineNotice() {
  return (
    <div className="min-h-[75vh] flex items-center justify-center px-4 py-14 bg-grid-pattern">
      <div className="max-w-xl w-full bg-[#FFFFFF] rounded-3xl border-2 border-[#0B1F5B] shadow-ink-lg p-8 sm:p-10 text-center space-y-6">
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#FFF2EF] border-2 border-[#DDB24A] text-[#DDB24A] text-xs font-mono font-bold uppercase tracking-wider">
          <PauseCircle className="w-4 h-4" />
          Organizer Portal · Temporarily Off
        </div>

        <div className="flex justify-center">
          <div className="inline-flex items-center px-5 py-3 rounded-2xl bg-[#0B1F5B] shadow-md">
            <img
              src="/brand/logo.png"
              alt="Events Update"
              className="h-12 w-auto object-contain"
            />
          </div>
        </div>

        <div className="space-y-2">
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#0B1F5B] tracking-tight">
            Organizer Portal is Temporarily Paused
          </h1>
          <p className="text-sm text-[#5C657E] leading-relaxed">
            Our Chennai event curation team is currently managing all college, apartment, and pop-up listings directly. If you are a brand or seller looking to book a stall, continue to our Vendor Portal below.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
          <Link
            href="/vendor/login"
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-[#0B1F5B] hover:bg-[#DDB24A] text-[#FFFFFF] hover:text-[#0B1F5B] border-2 border-[#0B1F5B] text-xs font-extrabold transition-all shadow-ink-sm"
          >
            <Store className="w-4 h-4" />
            Book a Stall (Vendor Portal)
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>

          <Link
            href="/"
            className="w-full sm:w-auto inline-flex items-center justify-center gap-1.5 px-5 py-3.5 rounded-xl bg-[#FFFFFF] hover:bg-[#EEF1F9] text-[#0B1F5B] border-2 border-[#0B1F5B] text-xs font-bold transition-colors"
          >
            <Home className="w-3.5 h-3.5" />
            Return Home
          </Link>
        </div>
      </div>
    </div>
  );
}
