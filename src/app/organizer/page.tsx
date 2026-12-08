// src/app/organizer/page.tsx
import Link from 'next/link';
import { getSession } from '@/lib/auth';
import { DataService } from '@/services/dataService';
import { OrganizerDashboardClient } from '@/components/organizer/OrganizerDashboardClient';
import { Lock, ArrowRight } from 'lucide-react';

export const dynamic = 'force-dynamic';

export default async function OrganizerDashboardPage() {
  const session = await getSession();

  if (!session || (session.role !== 'organizer' && session.role !== 'admin')) {
    return (
      <div className="min-h-[75vh] flex items-center justify-center px-4 py-14 bg-grid-pattern">
        <div className="max-w-md w-full bg-[#FFFFFF] rounded-3xl border-2 border-[#0B1F5B] shadow-ink-lg p-8 text-center space-y-5">
          <div className="w-12 h-12 rounded-2xl bg-[#D6A63A] border-2 border-[#0B1F5B] flex items-center justify-center mx-auto">
            <Lock className="w-6 h-6 text-[#0B1F5B]" />
          </div>
          <div className="space-y-1.5">
            <h1 className="text-2xl font-black text-[#0B1F5B]">
              Organizer Portal Sign-In Required
            </h1>
            <p className="text-xs text-[#5C657E] leading-relaxed">
              Sign in as an Organizer to load your venue location, configure stall counts, publish exhibitions, and issue vendor passes.
            </p>
          </div>
          <Link
            href="/login?role=organizer"
            className="w-full py-3.5 px-5 rounded-xl bg-[#0B1F5B] hover:bg-[#D6A63A] text-[#FFFFFF] hover:text-[#0B1F5B] border-2 border-[#0B1F5B] text-xs font-extrabold flex items-center justify-center gap-2 transition-colors shadow-ink-sm"
          >
            Continue as Organizer
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>
    );
  }

  const [profile, events, passes] = await Promise.all([
    DataService.getOrganizerAccountByContact(session.email, session.phone),
    DataService.getOrganizerEvents(session.role === 'admin' ? null : session.email),
    DataService.getOrganizerPasses(session.role === 'admin' ? null : session.email),
  ]);

  return (
    <OrganizerDashboardClient
      session={session}
      initialProfile={profile}
      initialEvents={events}
      initialPasses={passes}
      defaultTab="events"
    />
  );
}
