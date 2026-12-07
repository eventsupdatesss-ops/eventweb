// src/app/suriyab/page.tsx
import { redirect } from 'next/navigation';
import { getSession } from '@/lib/auth';
import { SuriyabLoginClient } from '@/components/admin/SuriyabLoginClient';

export const dynamic = 'force-dynamic';

export default async function SuriyabAdminEntryPage() {
  const session = await getSession();
  if (session?.role === 'admin') {
    redirect('/admin');
  }

  return <SuriyabLoginClient />;
}

