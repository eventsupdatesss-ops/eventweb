// src/app/vendor/onboarding/page.tsx
import { redirect } from 'next/navigation';
import Link from 'next/link';
import { getSession } from '@/lib/auth';
import { DataService, isSupabaseServiceConfigured } from '@/services/dataService';
import { VendorOnboardingWizard } from '@/components/vendor/VendorOnboardingWizard';
import { ArrowLeft, ShieldCheck } from 'lucide-react';

export const dynamic = 'force-dynamic';

export default async function VendorOnboardingPage() {
  const session = await getSession();
  if (!session || session.role !== 'vendor') {
    redirect('/login?role=vendor');
  }

  const registration = await DataService.getVendorRegistrationByContact(
    session.email,
    session.phone
  );

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b-2 border-[#0B1F5B] pb-5">
        <div className="space-y-1">
          <Link
            href="/vendor"
            className="inline-flex items-center gap-1.5 text-xs font-bold text-[#5C657E] hover:text-[#0B1F5B] mb-1"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Back to Vendor Dashboard
          </Link>
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-0.5 rounded-full bg-[#D6A63A] border border-[#0B1F5B] text-[10px] font-mono font-bold uppercase">
              Vendor Onboarding
            </span>
            <span className="text-xs font-mono text-[#5C657E]">{session.email}</span>
          </div>
          <h1 className="text-3xl font-black text-[#0B1F5B] tracking-tight">
            Vendor KYC, Shop Location &amp; Product Catalog
          </h1>
        </div>

        <div className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-[#FFFFFF] border-2 border-[#0B1F5B] text-xs font-bold shadow-ink-sm shrink-0">
          <ShieldCheck className="w-4 h-4 text-[#16A34A]" />
          <span>Status: {registration?.verification_status?.replace('_', ' ') || 'New Submission'}</span>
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

