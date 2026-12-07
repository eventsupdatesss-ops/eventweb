// src/app/events/page.tsx
import Link from 'next/link';
import { getSession } from '@/lib/auth';
import { Calendar, MapPin, Sparkles, ArrowUpRight, ArrowLeft } from 'lucide-react';

export const dynamic = 'force-dynamic';

export default async function EventsPage() {
  const session = await getSession();
  const bookStallHref =
    session?.role === 'vendor' ? '/vendor' : '/login?role=vendor';

  return (
    <div className="min-h-[75vh] bg-[#F7F7F5] bg-grid-pattern flex items-center justify-center px-4 sm:px-6 lg:px-8 py-16">
      <div className="max-w-2xl w-full bg-[#FFFFFF] rounded-3xl border-2 border-[#0A0A0A] shadow-ink-lg p-8 sm:p-12 text-center space-y-6">
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#D4FF00] border-2 border-[#0A0A0A] text-xs font-mono font-black uppercase tracking-wider text-[#0A0A0A] shadow-ink-sm">
          <Sparkles className="w-3.5 h-3.5" />
          Chennai Calendar · Coming Soon
        </div>

        <div className="space-y-3">
          <h1 className="text-3xl sm:text-5xl font-black text-[#0A0A0A] tracking-tight uppercase leading-[1.02]">
            Upcoming Events
            <span className="block text-[#5C5C66]">Dropping Soon.</span>
          </h1>
          <p className="text-sm sm:text-base text-[#5C5C66] max-w-lg mx-auto leading-relaxed">
            We&apos;re locking in our next lineup of Chennai college fests, gated apartment carnivals, corporate pop-ups, and weekend night bazaars. Register as a vendor now to get first access when stall bookings open.
          </p>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-3 text-xs font-mono font-bold text-[#0A0A0A] pt-1">
          <span className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-[#F7F7F5] border border-[#0A0A0A]">
            <MapPin className="w-3.5 h-3.5" />
            Chennai, India
          </span>
          <span className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-[#F7F7F5] border border-[#0A0A0A]">
            <Calendar className="w-3.5 h-3.5" />
            2026 Lineup Loading
          </span>
        </div>

        <div className="pt-4 flex flex-col sm:flex-row items-center justify-center gap-3">
          <Link
            href={bookStallHref}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-full bg-[#D4FF00] hover:bg-[#0A0A0A] text-[#0A0A0A] hover:text-[#D4FF00] border-2 border-[#0A0A0A] font-extrabold text-xs sm:text-sm transition-colors shadow-ink-sm"
          >
            <span>Register as Vendor / Book a Stall</span>
            <ArrowUpRight className="w-4 h-4" />
          </Link>

          <Link
            href="/"
            className="w-full sm:w-auto inline-flex items-center justify-center gap-1.5 px-5 py-3.5 rounded-full bg-[#FFFFFF] hover:bg-[#EFEFEB] text-[#0A0A0A] border-2 border-[#0A0A0A] font-bold text-xs sm:text-sm transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Home
          </Link>
        </div>
      </div>
    </div>
  );
}
