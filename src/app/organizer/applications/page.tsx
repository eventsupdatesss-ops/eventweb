// src/app/organizer/applications/page.tsx
import { redirect } from 'next/navigation';
import { getSession } from '@/lib/auth';
import { DataService } from '@/services/dataService';
import { OrganizerDashboardClient } from '@/components/organizer/OrganizerDashboardClient';

export const dynamic = 'force-dynamic';

export default async function OrganizerApplicationsPage() {
  const session = await getSession();
  if (!session || (session.role !== 'organizer' && session.role !== 'admin')) {
    redirect('/login?role=organizer');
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
      defaultTab="applications"
    />
  );
}
