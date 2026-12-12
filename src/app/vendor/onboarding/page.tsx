// src/app/vendor/onboarding/page.tsx
import { redirect } from 'next/navigation';
import Link from 'next/link';
import { getSession } from '@/lib/auth';
import { DataService, isSupabaseServiceConfigured } from '@/services/dataService';
import { VendorOnboardingWizard } from '@/components/vendor/VendorOnboardingWizard';
import { ArrowLeft } from 'lucide-react';

export const dynamic = 'force-dynamic';

export default async function VendorOnboardingPage() {
  const session = await getSession();
  if (!session || session.role !== 'vendor') {
    redirect('/vendor/login');
  }

  const registration = await DataService.getVendorRegistrationByContact(
    session.email,
    session.phone
  );

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#DDB24A]/30 pb-5">
        <div className="space-y-1.5">
          <Link
            href="/vendor"
            className="inline-flex items-center gap-1.5 text-xs font-bold text-[#B8C4E0] hover:text-[#DDB24A] mb-1 transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Back to Vendor Dashboard
          </Link>
          <h1 className="text-2xl sm:text-3xl font-black text-[#FFFFFF] tracking-tight">
            Vendor{' '}
            <span className="text-gold-gradient">Profile</span>
          </h1>
        </div>
      </div>

      <VendorOnboardingWizard
        session={session}
        initialRegistration={registration}
        supabaseConfigured={isSupabaseServiceConfigured()}
      />
    </div>
  );
}

