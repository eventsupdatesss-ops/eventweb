// src/app/vendor/page.tsx
import Link from 'next/link';
import { DataService } from '@/services/dataService';
import { getSession, maskAadharNumber } from '@/lib/auth';
import { formatPaiseToINR, formatDateOnly } from '@/lib/utils';
import {
  Store,
  Clock,
  CheckCircle2,
  ArrowRight,
  FileText,
  MapPin,
  Fingerprint,
  Package,
  AlertCircle,
  Lock,
  Ticket,
  Calendar,
} from 'lucide-react';

export const dynamic = 'force-dynamic';

export default async function VendorDashboardPage() {
  const session = await getSession();

  if (!session || session.role !== 'vendor') {
    return (
      <div className="min-h-[75vh] flex items-center justify-center px-4 py-14 bg-grid-pattern">
        <div className="max-w-md w-full bg-[#FFFFFF] rounded-3xl border-2 border-[#0B1F5B] shadow-ink-lg p-8 text-center space-y-5">
          <div className="w-12 h-12 rounded-2xl bg-[#D6A63A] border-2 border-[#0B1F5B] flex items-center justify-center mx-auto">
            <Lock className="w-6 h-6 text-[#0B1F5B]" />
          </div>
          <div className="space-y-1.5">
            <h1 className="text-2xl font-black text-[#0B1F5B]">Vendor Portal Sign-In Required</h1>
            <p className="text-xs text-[#5C657E] leading-relaxed">
              Sign in as a vendor to enter your shop location, Aadhaar verification, product catalog, and receive Digital Stall Passes.
            </p>
          </div>
          <Link
            href="/login?role=vendor"
            className="w-full py-3.5 px-5 rounded-xl bg-[#0B1F5B] hover:bg-[#D6A63A] text-[#FFFFFF] hover:text-[#0B1F5B] border-2 border-[#0B1F5B] text-xs font-extrabold flex items-center justify-center gap-2 transition-colors shadow-ink-sm"
          >
            Continue as Vendor
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>
    );
  }

  const vendorId = '22222222-2222-2222-2222-222222222222';
  const [registration, passes, bookings] = await Promise.all([
    DataService.getVendorRegistrationByContact(session.email, session.phone),
    DataService.getVendorPasses(session.email),
    DataService.getVendorBookings(vendorId),
  ]);

  const issuedPasses = passes.filter((p) => p.pass_status === 'issued');
  const pendingPasses = passes.filter((p) => p.application_status === 'pending');
  const confirmedBookings = bookings.filter((b) => b.status === 'confirmed').length;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-8">
      {/* Sapphire Welcome Banner */}
      <div className="bg-[#0B1F5B] text-[#FFFFFF] rounded-3xl p-6 sm:p-8 border-2 border-[#0B1F5B] shadow-ink flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="space-y-1.5">
          <div className="flex flex-wrap items-center gap-2">
            <span className="px-3 py-0.5 rounded-full bg-[#D6A63A] text-[#0B1F5B] text-[10px] font-mono font-black uppercase">
              Vendor Portal
            </span>
            <span className="text-xs font-mono text-[#D6DDF0]">{session.email}</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black text-[#FFFFFF]">
            {registration?.business_name || `${session.name}'s Vendor Workspace`}
          </h1>
          <p className="text-xs sm:text-sm text-[#D6DDF0]">
            {registration
              ? `${registration.business_category} · ${registration.city}, ${registration.state}`
              : 'Complete your vendor KYC, shop location, Aadhaar upload, and product catalog to get verified.'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 shrink-0">
          <Link
            href="/vendor/onboarding"
            className="inline-flex items-center justify-center px-4 py-2.5 rounded-xl bg-[#D6A63A] hover:bg-[#FFFFFF] text-[#0B1F5B] border-2 border-[#D6A63A] text-xs font-black transition-colors"
          >
            {registration ? 'Edit KYC & Products' : 'Complete Vendor KYC'}
            <ArrowRight className="w-3.5 h-3.5 ml-1.5" />
          </Link>

          <Link
            href="/events"
            className="inline-flex items-center justify-center px-4 py-2.5 rounded-xl bg-[#FFFFFF] hover:bg-[#D6A63A] text-[#0B1F5B] border-2 border-[#FFFFFF] text-xs font-black transition-colors"
          >
            <Store className="w-4 h-4 mr-1.5" />
            Discover Expos
          </Link>
        </div>
      </div>

      {/* Onboarding & KYC Status Card */}
      {!registration ? (
        <div className="p-6 sm:p-7 rounded-3xl bg-[#D6A63A] border-2 border-[#0B1F5B] shadow-ink flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3.5">
            <div className="w-10 h-10 rounded-xl bg-[#0B1F5B] text-[#D6A63A] flex items-center justify-center shrink-0">
              <AlertCircle className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-black text-[#0B1F5B]">
                Action Required: Complete Your Vendor Details &amp; Product Upload
              </h2>
              <p className="text-xs text-[#0B1F5B]/85 mt-0.5 font-medium">
                Submit your shop location, 12-digit Aadhaar number + Aadhaar card upload, and product images to get verified and receive stall passes.
              </p>
            </div>
          </div>
          <Link
            href="/vendor/onboarding"
            className="px-5 py-3 rounded-xl bg-[#0B1F5B] text-[#FFFFFF] hover:bg-[#FFFFFF] hover:text-[#0B1F5B] border-2 border-[#0B1F5B] text-xs font-black shrink-0 text-center transition-colors"
          >
            Start KYC &amp; Catalog →
          </Link>
        </div>
      ) : (
        <div className="bg-[#FFFFFF] rounded-3xl border-2 border-[#0B1F5B] shadow-ink p-6 sm:p-8 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b-2 border-[#0B1F5B] pb-4">
            <div>
              <span className="text-[10px] font-mono font-bold uppercase tracking-widest text-[#5C657E]">
                Registered Brand Profile
              </span>
              <h2 className="text-xl font-black text-[#0B1F5B]">
                KYC Verification &amp; Product Catalog
              </h2>
            </div>

            <span
              className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-mono font-bold uppercase border-2 border-[#0B1F5B] ${
                registration.verification_status === 'verified'
                  ? 'bg-[#D6A63A] text-[#0B1F5B]'
                  : registration.verification_status === 'rejected'
                  ? 'bg-[#FEE2E2] text-[#991B1B]'
                  : 'bg-[#EEF1F9] text-[#0B1F5B]'
              }`}
            >
              {registration.verification_status === 'verified'
                ? '✓ Verified Vendor'
                : registration.verification_status === 'rejected'
                ? 'Declined'
                : 'Pending Admin Review'}
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
            <div className="p-4 rounded-2xl bg-[#EEF1F9] border border-[#0B1F5B] space-y-1">
              <div className="flex items-center gap-1.5 text-[11px] font-mono font-bold uppercase text-[#5C657E]">
                <MapPin className="w-3.5 h-3.5 text-[#0B1F5B]" />
                Shop Location
              </div>
              <div className="font-bold text-[#0B1F5B]">{registration.shop_location}</div>
              <div className="text-[#5C657E]">
                {registration.city}, {registration.state} — {registration.pincode}
              </div>
            </div>

            <div className="p-4 rounded-2xl bg-[#EEF1F9] border border-[#0B1F5B] space-y-1">
              <div className="flex items-center gap-1.5 text-[11px] font-mono font-bold uppercase text-[#5C657E]">
                <Fingerprint className="w-3.5 h-3.5 text-[#0B1F5B]" />
                Aadhaar KYC
              </div>
              <div className="font-mono font-black text-sm text-[#0B1F5B]">
                {maskAadharNumber(registration.aadhar_number)}
              </div>
              <div className="text-[#16A34A] font-bold">
                {registration.aadhar_card_url
                  ? '✓ Aadhaar document uploaded'
                  : 'Document pending upload'}
              </div>
            </div>

            <div className="p-4 rounded-2xl bg-[#EEF1F9] border border-[#0B1F5B] space-y-1">
              <div className="flex items-center gap-1.5 text-[11px] font-mono font-bold uppercase text-[#5C657E]">
                <Package className="w-3.5 h-3.5 text-[#0B1F5B]" />
                Uploaded Product List
              </div>
              <div className="text-lg font-black text-[#0B1F5B]">
                {registration.products?.length || 0} Product(s)
              </div>
              <Link
                href="/vendor/onboarding"
                className="text-[#0B1F5B] font-extrabold underline underline-offset-2"
              >
                Manage products &amp; photos →
              </Link>
            </div>
          </div>

          {registration.products && registration.products.length > 0 && (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 pt-1">
              {registration.products.map((prod) => (
                <div
                  key={prod.id}
                  className="p-3.5 rounded-2xl border-2 border-[#0B1F5B] bg-[#FFFFFF] flex items-center gap-3.5"
                >
                  {prod.image_url ? (
                    <img
                      src={prod.image_url}
                      alt={prod.name}
                      className="w-16 h-16 rounded-xl object-cover border border-[#0B1F5B] shrink-0"
                    />
                  ) : (
                    <div className="w-16 h-16 rounded-xl bg-[#EEF1F9] border border-[#0B1F5B] flex items-center justify-center shrink-0">
                      <Package className="w-5 h-5 text-[#5C657E]" />
                    </div>
                  )}
                  <div className="min-w-0">
                    <div className="font-extrabold text-xs text-[#0B1F5B] truncate">
                      {prod.name}
                    </div>
                    <div className="text-[11px] text-[#5C657E] truncate">{prod.category}</div>
                    <div className="text-xs font-mono font-black text-[#0B1F5B] mt-0.5">
                      {formatPaiseToINR(prod.price_paise)}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Stats Overview */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
        <div className="bg-[#D6A63A] text-[#0B1F5B] p-6 rounded-3xl border-2 border-[#0B1F5B] shadow-ink space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-mono font-bold uppercase tracking-wider">
              Active Stall Passes
            </span>
            <Ticket className="w-4 h-4" />
          </div>
          <div className="text-3xl font-black">{issuedPasses.length + confirmedBookings}</div>
          <div className="text-xs font-bold opacity-85">Issued by Organizer / Admin</div>
        </div>

        <div className="bg-[#FFFFFF] p-6 rounded-3xl border-2 border-[#0B1F5B] shadow-ink space-y-2">
          <div className="flex items-center justify-between text-[#5C657E]">
            <span className="text-xs font-mono font-bold uppercase tracking-wider">
              Pending Approvals
            </span>
            <Clock className="w-4 h-4 text-[#D6A63A]" />
          </div>
          <div className="text-3xl font-black text-[#0B1F5B]">{pendingPasses.length}</div>
          <div className="text-xs text-[#5C657E]">Awaiting organizer pass</div>
        </div>

        <div className="bg-[#FFFFFF] p-6 rounded-3xl border-2 border-[#0B1F5B] shadow-ink space-y-2">
          <div className="flex items-center justify-between text-[#5C657E]">
            <span className="text-xs font-mono font-bold uppercase tracking-wider">
              Total Applications
            </span>
            <FileText className="w-4 h-4 text-[#0B1F5B]" />
          </div>
          <div className="text-3xl font-black text-[#0B1F5B]">{passes.length}</div>
          <div className="text-xs text-[#16A34A] font-bold">Connected to Organizer &amp; Admin</div>
        </div>
      </div>

      {/* Digital Stall Passes Section */}
      <div className="bg-[#FFFFFF] rounded-3xl border-2 border-[#0B1F5B] shadow-ink p-6 sm:p-8 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b-2 border-[#0B1F5B] pb-3">
          <div>
            <h2 className="text-lg font-black text-[#0B1F5B]">
              My Digital Stall Passes &amp; Applications
            </h2>
            <p className="text-xs text-[#5C657E]">
              Passes issued by Organizers or Event.updates Admin appear here automatically.
            </p>
          </div>
          <Link
            href="/vendor/bookings"
            className="text-xs font-extrabold text-[#0B1F5B] hover:underline flex items-center"
          >
            Open Pass Wallet <ArrowRight className="w-3.5 h-3.5 ml-1" />
          </Link>
        </div>

        {passes.length === 0 ? (
          <div className="p-8 rounded-2xl border-2 border-dashed border-[#0B1F5B] bg-[#EEF1F9] text-center space-y-3">
            <Ticket className="w-10 h-10 text-[#0B1F5B] mx-auto" />
            <p className="text-sm font-black text-[#0B1F5B]">No stall passes yet.</p>
            <p className="text-xs text-[#5C657E]">
              Browse live Chennai expos and apply for a stall — once approved by the Organizer or Admin, your pass unlocks here.
            </p>
            <Link
              href="/events"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#0B1F5B] text-[#D6A63A] text-xs font-black"
            >
              Browse Chennai Expos →
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {passes.map((pass) => (
              <div
                key={pass.id}
                className="rounded-2xl border-2 border-[#0B1F5B] overflow-hidden bg-[#FFFFFF] shadow-ink-sm"
              >
                <div className="bg-[#0B1F5B] text-[#FFFFFF] p-4 flex items-center justify-between">
                  <div>
                    <span className="text-[10px] font-mono font-bold uppercase tracking-widest text-[#D6A63A]">
                      {pass.pass_status === 'issued' ? 'Verified Digital Stall Pass' : 'Stall Application'}
                    </span>
                    <div className="font-mono text-sm font-black mt-0.5">
                      {pass.pass_code} {pass.stall_number ? `· Stall ${pass.stall_number}` : ''}
                    </div>
                  </div>
                  <span
                    className={`px-2.5 py-1 rounded-lg text-[10px] font-mono font-black uppercase ${
                      pass.pass_status === 'issued'
                        ? 'bg-[#D6A63A] text-[#0B1F5B]'
                        : pass.application_status === 'rejected'
                        ? 'bg-[#FEE2E2] text-[#991B1B]'
                        : 'bg-[#FFFFFF] text-[#0B1F5B]'
                    }`}
                  >
                    {pass.pass_status === 'issued' ? 'Issued' : pass.application_status}
                  </span>
                </div>

                <div className="p-4 space-y-2.5 text-xs">
                  <div className="font-black text-sm text-[#0B1F5B]">{pass.event_title}</div>
                  <div className="flex items-center gap-1.5 text-[#5C657E]">
                    <MapPin className="w-3.5 h-3.5 text-[#D6A63A] shrink-0" />
                    <span>
                      {pass.venue_name}, {pass.city}
                    </span>
                  </div>
                  <div className="flex items-center gap-1.5 text-[#5C657E]">
                    <Calendar className="w-3.5 h-3.5 text-[#0B1F5B] shrink-0" />
                    <span>{formatDateOnly(pass.starts_at)}</span>
                  </div>
                  <div className="pt-2 border-t border-[#D4DCF0] flex items-center justify-between font-bold text-[#0B1F5B]">
                    <span>
                      {pass.stall_type_name} × {pass.quantity}
                    </span>
                    <span>{formatPaiseToINR(pass.amount_paise)}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
