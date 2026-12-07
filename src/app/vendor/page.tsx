// src/app/vendor/page.tsx
import Link from 'next/link';
import { DataService } from '@/services/dataService';
import { getSession, maskAadharNumber } from '@/lib/auth';
import { formatPaiseToINR, getEventCoverImage } from '@/lib/utils';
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
} from 'lucide-react';

export const dynamic = 'force-dynamic';

export default async function VendorDashboardPage() {
  const session = await getSession();

  if (!session || session.role !== 'vendor') {
    return (
      <div className="min-h-[75vh] flex items-center justify-center px-4 py-14 bg-grid-pattern">
        <div className="max-w-md w-full bg-[#FFFFFF] rounded-3xl border-2 border-[#0A0A0A] shadow-ink-lg p-8 text-center space-y-5">
          <div className="w-12 h-12 rounded-2xl bg-[#D4FF00] border-2 border-[#0A0A0A] flex items-center justify-center mx-auto">
            <Lock className="w-6 h-6 text-[#0A0A0A]" />
          </div>
          <div className="space-y-1.5">
            <h1 className="text-2xl font-black text-[#0A0A0A]">Vendor Portal Sign-In Required</h1>
            <p className="text-xs text-[#5C5C66] leading-relaxed">
              Sign in or continue as a vendor to enter your shop location, Aadhaar verification, product catalog, and manage stall applications.
            </p>
          </div>
          <Link
            href="/login?role=vendor"
            className="w-full py-3.5 px-5 rounded-xl bg-[#0A0A0A] hover:bg-[#D4FF00] text-[#FFFFFF] hover:text-[#0A0A0A] border-2 border-[#0A0A0A] text-xs font-extrabold flex items-center justify-center gap-2 transition-colors shadow-ink-sm"
          >
            Continue as Vendor
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>
    );
  }

  const vendorId = '22222222-2222-2222-2222-222222222222';
  const [registration, applications, bookings] = await Promise.all([
    DataService.getVendorRegistrationByContact(session.email, session.phone),
    DataService.getVendorApplications(vendorId),
    DataService.getVendorBookings(vendorId),
  ]);

  const pendingApps = applications.filter((a) => a.status === 'pending').length;
  const approvedApps = applications.filter((a) => a.status === 'approved').length;
  const confirmedBookings = bookings.filter((b) => b.status === 'confirmed').length;
  const pendingPaymentBookings = bookings.filter((b) => b.status === 'pending_payment');

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Welcome Banner */}
      <div className="bg-[#FFFFFF] text-[#0A0A0A] rounded-3xl p-7 sm:p-8 border-2 border-[#0A0A0A] shadow-ink flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className="px-2.5 py-0.5 rounded-full bg-[#D4FF00] border border-[#0A0A0A] text-[10px] font-mono font-bold uppercase">
              Vendor Portal
            </span>
            <span className="text-xs font-mono text-[#5C5C66]">{session.email}</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black text-[#0A0A0A]">
            {registration?.business_name || `${session.name}'s Vendor Workspace`}
          </h1>
          <p className="text-xs sm:text-sm text-[#5C5C66]">
            {registration
              ? `${registration.business_category} · ${registration.city}, ${registration.state}`
              : 'Complete your vendor KYC, shop location, Aadhaar upload, and product catalog to get verified.'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 shrink-0">
          <Link
            href="/vendor/onboarding"
            className="inline-flex items-center justify-center px-4 py-2.5 rounded-xl bg-[#D4FF00] hover:bg-[#0A0A0A] text-[#0A0A0A] hover:text-[#D4FF00] border-2 border-[#0A0A0A] text-xs font-extrabold transition-colors shadow-ink-sm"
          >
            {registration ? 'Edit KYC & Products' : 'Complete Vendor KYC'}
            <ArrowRight className="w-3.5 h-3.5 ml-1.5" />
          </Link>

          <Link
            href="/events"
            className="inline-flex items-center justify-center px-4 py-2.5 rounded-xl bg-[#0A0A0A] hover:bg-[#EFEFEB] text-[#FFFFFF] hover:text-[#0A0A0A] border-2 border-[#0A0A0A] text-xs font-extrabold transition-colors"
          >
            <Store className="w-4 h-4 mr-1.5" />
            Discover Expos
          </Link>
        </div>
      </div>

      {/* Onboarding & KYC Status Card */}
      {!registration ? (
        <div className="p-6 sm:p-7 rounded-3xl bg-[#D4FF00] border-2 border-[#0A0A0A] shadow-ink flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3.5">
            <div className="w-10 h-10 rounded-xl bg-[#0A0A0A] text-[#D4FF00] flex items-center justify-center shrink-0">
              <AlertCircle className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-black text-[#0A0A0A]">
                Action Required: Complete Your Vendor Details &amp; Product Upload
              </h2>
              <p className="text-xs text-[#0A0A0A]/80 mt-0.5 font-medium">
                Submit your name, email, shop location, 12-digit Aadhaar number + Aadhaar card upload, and product list with product images to book stalls.
              </p>
            </div>
          </div>
          <Link
            href="/vendor/onboarding"
            className="px-5 py-3 rounded-xl bg-[#0A0A0A] text-[#FFFFFF] hover:bg-[#FFFFFF] hover:text-[#0A0A0A] border-2 border-[#0A0A0A] text-xs font-extrabold shrink-0 text-center transition-colors"
          >
            Start KYC &amp; Catalog →
          </Link>
        </div>
      ) : (
        <div className="bg-[#FFFFFF] rounded-3xl border-2 border-[#0A0A0A] shadow-ink p-6 sm:p-8 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b-2 border-[#0A0A0A] pb-4">
            <div>
              <span className="text-[10px] font-mono font-bold uppercase tracking-widest text-[#5C5C66]">
                Registered Brand Profile
              </span>
              <h2 className="text-xl font-black text-[#0A0A0A]">
                KYC Verification &amp; Product Catalog
              </h2>
            </div>

            <span
              className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-mono font-bold uppercase border-2 border-[#0A0A0A] ${
                registration.verification_status === 'verified'
                  ? 'bg-[#D4FF00] text-[#0A0A0A]'
                  : registration.verification_status === 'rejected'
                  ? 'bg-[#FFF2EF] text-[#FF3B1D]'
                  : 'bg-[#EFEFEB] text-[#0A0A0A]'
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
            <div className="p-4 rounded-2xl bg-[#F7F7F5] border border-[#0A0A0A] space-y-1">
              <div className="flex items-center gap-1.5 text-[11px] font-mono font-bold uppercase text-[#5C5C66]">
                <MapPin className="w-3.5 h-3.5 text-[#0A0A0A]" />
                Shop Location
              </div>
              <div className="font-bold text-[#0A0A0A]">{registration.shop_location}</div>
              <div className="text-[#5C5C66]">
                {registration.city}, {registration.state} — {registration.pincode}
              </div>
            </div>

            <div className="p-4 rounded-2xl bg-[#F7F7F5] border border-[#0A0A0A] space-y-1">
              <div className="flex items-center gap-1.5 text-[11px] font-mono font-bold uppercase text-[#5C5C66]">
                <Fingerprint className="w-3.5 h-3.5 text-[#0A0A0A]" />
                Aadhaar KYC
              </div>
              <div className="font-mono font-black text-sm text-[#0A0A0A]">
                {maskAadharNumber(registration.aadhar_number)}
              </div>
              <div className="text-[#16A34A] font-bold">
                {registration.aadhar_card_url
                  ? '✓ Aadhaar document uploaded'
                  : 'Document pending upload'}
              </div>
            </div>

            <div className="p-4 rounded-2xl bg-[#F7F7F5] border border-[#0A0A0A] space-y-1">
              <div className="flex items-center gap-1.5 text-[11px] font-mono font-bold uppercase text-[#5C5C66]">
                <Package className="w-3.5 h-3.5 text-[#0A0A0A]" />
                Uploaded Product List
              </div>
              <div className="text-lg font-black text-[#0A0A0A]">
                {registration.products?.length || 0} Product(s)
              </div>
              <Link
                href="/vendor/onboarding"
                className="text-[#0A0A0A] font-extrabold underline underline-offset-2"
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
                  className="p-3.5 rounded-2xl border-2 border-[#0A0A0A] bg-[#FFFFFF] flex items-center gap-3.5"
                >
                  {prod.image_url ? (
                    <img
                      src={prod.image_url}
                      alt={prod.name}
                      className="w-16 h-16 rounded-xl object-cover border border-[#0A0A0A] shrink-0"
                    />
                  ) : (
                    <div className="w-16 h-16 rounded-xl bg-[#EFEFEB] border border-[#0A0A0A] flex items-center justify-center shrink-0">
                      <Package className="w-5 h-5 text-[#5C5C66]" />
                    </div>
                  )}
                  <div className="min-w-0">
                    <div className="font-extrabold text-xs text-[#0A0A0A] truncate">
                      {prod.name}
                    </div>
                    <div className="text-[11px] text-[#5C5C66] truncate">{prod.category}</div>
                    <div className="text-xs font-mono font-black text-[#0A0A0A] mt-0.5">
                      {formatPaiseToINR(prod.price_paise)}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Urgent Alert if Pending Payment Holds exist */}
      {pendingPaymentBookings.length > 0 && (
        <div className="p-5 rounded-2xl bg-[#FFF2EF] border-2 border-[#FF3B1D] shadow-ink flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-[#FF3B1D] text-[#FFFFFF] flex items-center justify-center font-bold">
              <Clock className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-sm font-extrabold text-[#0A0A0A]">
                You have an approved stall ready for payment
              </h3>
              <p className="text-xs text-[#5C5C66]">
                A 30-minute reservation hold is currently active. Complete checkout to secure your stall.
              </p>
            </div>
          </div>
          <Link
            href={`/vendor/bookings/${pendingPaymentBookings[0].id}/pay`}
            className="px-4 py-2.5 bg-[#0A0A0A] hover:bg-[#D4FF00] text-[#FFFFFF] hover:text-[#0A0A0A] border-2 border-[#0A0A0A] font-extrabold text-xs rounded-xl transition-colors text-center shrink-0"
          >
            Complete Payment Now
          </Link>
        </div>
      )}

      {/* Stats Overview */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
        <div className="bg-[#FFFFFF] p-6 rounded-3xl border-2 border-[#0A0A0A] shadow-ink space-y-2">
          <div className="flex items-center justify-between text-[#5C5C66]">
            <span className="text-xs font-mono font-bold uppercase tracking-wider">
              Total Applications
            </span>
            <FileText className="w-4 h-4 text-[#0A0A0A]" />
          </div>
          <div className="text-3xl font-black text-[#0A0A0A]">{applications.length}</div>
          <div className="text-xs text-[#5C5C66]">{pendingApps} pending review</div>
        </div>

        <div className="bg-[#FFFFFF] p-6 rounded-3xl border-2 border-[#0A0A0A] shadow-ink space-y-2">
          <div className="flex items-center justify-between text-[#5C5C66]">
            <span className="text-xs font-mono font-bold uppercase tracking-wider">
              Approved Holds
            </span>
            <Clock className="w-4 h-4 text-[#FF3B1D]" />
          </div>
          <div className="text-3xl font-black text-[#0A0A0A]">{approvedApps}</div>
          <div className="text-xs text-[#FF3B1D] font-bold">Active holds ready for checkout</div>
        </div>

        <div className="bg-[#FFFFFF] p-6 rounded-3xl border-2 border-[#0A0A0A] shadow-ink space-y-2">
          <div className="flex items-center justify-between text-[#5C5C66]">
            <span className="text-xs font-mono font-bold uppercase tracking-wider">
              Confirmed Bookings
            </span>
            <CheckCircle2 className="w-4 h-4 text-[#16A34A]" />
          </div>
          <div className="text-3xl font-black text-[#0A0A0A]">{confirmedBookings}</div>
          <div className="text-xs text-[#16A34A] font-bold">Digital passes verified</div>
        </div>
      </div>

      {/* Applications Quick List */}
      <div className="bg-[#FFFFFF] rounded-3xl border-2 border-[#0A0A0A] shadow-ink p-6 sm:p-8 space-y-4">
        <div className="flex items-center justify-between border-b-2 border-[#0A0A0A] pb-3">
          <h2 className="text-base font-black text-[#0A0A0A]">Recent Stall Applications</h2>
          <Link
            href="/vendor/applications"
            className="text-xs font-extrabold text-[#0A0A0A] hover:underline flex items-center"
          >
            View all applications <ArrowRight className="w-3.5 h-3.5 ml-1" />
          </Link>
        </div>

        <div className="space-y-3">
          {applications.length === 0 ? (
            <div className="p-8 rounded-2xl border-2 border-dashed border-[#C8C8C0] bg-[#F7F7F5] text-center space-y-2">
              <p className="text-sm font-bold text-[#0A0A0A]">No stall applications submitted yet.</p>
              <p className="text-xs text-[#5C5C66]">
                Complete your vendor registration above, then browse upcoming Chennai events when bookings open.
              </p>
            </div>
          ) : (
            applications.map((app) => {
              const coverImg = getEventCoverImage(app.event?.event_category, app.event?.id);
              return (
                <div
                  key={app.id}
                  className="p-4 rounded-2xl border-2 border-[#0A0A0A] bg-[#F7F7F5] flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                >
                  <div className="flex items-center gap-3.5">
                    <img
                      src={coverImg}
                      alt={app.event?.title || 'Event'}
                      className="w-16 h-16 rounded-xl object-cover border-2 border-[#0A0A0A] shrink-0"
                    />
                    <div className="space-y-1">
                      <div className="font-extrabold text-sm text-[#0A0A0A]">{app.event?.title}</div>
                      <div className="text-xs text-[#5C5C66]">
                        Stall: <strong className="text-[#0A0A0A]">{app.stall_type?.name}</strong> · Quantity: {app.quantity}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    <span
                      className={`px-2.5 py-1 rounded-lg text-[10px] font-mono font-bold uppercase border border-[#0A0A0A] ${
                        app.status === 'approved'
                          ? 'bg-[#D4FF00] text-[#0A0A0A]'
                          : app.status === 'pending'
                          ? 'bg-[#FFFFFF] text-[#0A0A0A]'
                          : 'bg-[#FFF2EF] text-[#FF3B1D]'
                      }`}
                    >
                      {app.status}
                    </span>

                    {app.status === 'approved' && (
                      <Link
                        href="/vendor/applications"
                        className="px-3.5 py-1.5 rounded-xl bg-[#0A0A0A] hover:bg-[#D4FF00] text-[#FFFFFF] hover:text-[#0A0A0A] border border-[#0A0A0A] text-xs font-extrabold transition-colors"
                      >
                        Proceed to Pay
                      </Link>
                    )}
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
