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
      <div className="min-h-[75vh] flex items-center justify-center px-4 py-14">
        <div className="max-w-md w-full silk-glass-card rounded-3xl p-8 text-center space-y-5">
          <div className="w-12 h-12 rounded-2xl btn-gold-silk flex items-center justify-center mx-auto">
            <Lock className="w-6 h-6 text-[#07143D]" />
          </div>
          <div className="space-y-2">
            <h1 className="text-2xl sm:text-3xl font-black text-[#FFFFFF]">
              Organizer Portal{' '}
              <span className="text-gold-gradient">
                Sign-In
              </span>
            </h1>
            <p className="text-xs text-[#C8D3EE] leading-relaxed">
              Sign in as an Organizer to load your venue location, configure stall counts, publish exhibitions, and issue vendor passes.
            </p>
          </div>
          <Link
            href="/organizer/login"
            className="w-full py-3.5 px-5 rounded-full btn-gold-silk text-xs font-extrabold flex items-center justify-center gap-2 transition-all"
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
