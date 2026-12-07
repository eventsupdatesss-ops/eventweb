// src/app/admin/page.tsx
import Link from 'next/link';
import { DataService, isSupabaseServiceConfigured } from '@/services/dataService';
import { getSession, maskAadharNumber } from '@/lib/auth';
import { formatPaiseToINR, formatDateOnly } from '@/lib/utils';
import { AdminEventDecision } from '@/components/admin/AdminEventDecision';
import { AdminRefundDecision } from '@/components/admin/AdminRefundDecision';
import { AdminVendorDecision } from '@/components/admin/AdminVendorDecision';
import {
  ShieldCheck,
  RotateCcw,
  Calendar,
  Lock,
  ArrowRight,
  MapPin,
  Fingerprint,
  Package,
  ExternalLink,
  Store,
} from 'lucide-react';

export const dynamic = 'force-dynamic';

export default async function AdminDashboardPage() {
  const session = await getSession();

  if (!session || session.role !== 'admin') {
    return (
      <div className="min-h-[75vh] flex items-center justify-center px-4 py-14 bg-grid-pattern">
        <div className="max-w-md w-full bg-[#FFFFFF] rounded-3xl border-2 border-[#0A0A0A] shadow-ink-lg p-8 text-center space-y-5">
          <div className="w-12 h-12 rounded-2xl bg-[#0A0A0A] text-[#D4FF00] border-2 border-[#0A0A0A] flex items-center justify-center mx-auto">
            <Lock className="w-6 h-6" />
          </div>
          <div className="space-y-1.5">
            <h1 className="text-2xl font-black text-[#0A0A0A]">Restricted Area</h1>
            <p className="text-xs text-[#5C5C66] leading-relaxed">
              This operations page is restricted to authorized Event.updates administrators.
            </p>
          </div>
          <Link
            href="/"
            className="w-full py-3.5 px-5 rounded-xl bg-[#0A0A0A] hover:bg-[#D4FF00] text-[#FFFFFF] hover:text-[#0A0A0A] border-2 border-[#0A0A0A] text-xs font-extrabold flex items-center justify-center gap-2 transition-colors shadow-ink-sm"
          >
            Return to Home
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>
    );
  }

  const [vendorRegistrations, events, refunds] = await Promise.all([
    DataService.getAllVendorRegistrations(),
    DataService.getAdminEvents(),
    DataService.getAllRefundRequests(),
  ]);

  const pendingVendors = vendorRegistrations.filter(
    (v) => v.verification_status === 'pending_review'
  );
  const pendingEvents = events.filter((e) => e.review_status === 'pending_review');
  const pendingRefunds = refunds.filter((r) => r.status === 'requested');

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-10">
      {/* Admin Header */}
      <div className="bg-[#0A0A0A] text-[#FFFFFF] rounded-3xl p-7 sm:p-8 border-2 border-[#0A0A0A] shadow-ink flex flex-col sm:flex-row sm:items-center justify-between gap-6">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="px-2.5 py-0.5 rounded-full bg-[#D4FF00] text-[#0A0A0A] text-[10px] font-mono font-bold uppercase">
              Admin Operations
            </span>
            <span className="text-xs font-mono text-[#B4B4BE]">
              Signed in as {session.email}
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black text-[#FFFFFF] mt-2">
            Event.updates Verification &amp; Dispute Console
          </h1>
          <p className="text-xs sm:text-sm text-[#B4B4BE] mt-1">
            Inspect vendor Aadhaar uploads, shop locations, product catalogs, exhibition submissions, and refund requests.
          </p>
        </div>

        <span className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-[#1C1C21] border border-[#D4FF00] text-[11px] font-mono font-bold text-[#D4FF00] shrink-0">
          {isSupabaseServiceConfigured() ? '● SUPABASE LIVE' : '● SANDBOX MODE'}
        </span>
      </div>

      {/* Metrics */}
      <div className="grid grid-cols-1 sm:grid-cols-4 gap-5">
        <div className="bg-[#D4FF00] p-6 rounded-3xl border-2 border-[#0A0A0A] shadow-ink space-y-2">
          <div className="flex items-center justify-between text-[#0A0A0A]">
            <span className="text-xs font-mono font-bold uppercase">Vendor KYC Queue</span>
            <Store className="w-4 h-4" />
          </div>
          <div className="text-3xl font-black text-[#0A0A0A]">{pendingVendors.length}</div>
          <div className="text-xs font-bold text-[#0A0A0A]/80">
            {vendorRegistrations.length} total registered vendors
          </div>
        </div>

        <div className="bg-[#FFFFFF] p-6 rounded-3xl border-2 border-[#0A0A0A] shadow-ink space-y-2">
          <div className="flex items-center justify-between text-[#5C5C66]">
            <span className="text-xs font-mono font-bold uppercase">Pending Events</span>
            <Calendar className="w-4 h-4 text-[#0A0A0A]" />
          </div>
          <div className="text-3xl font-black text-[#0A0A0A]">{pendingEvents.length}</div>
          <div className="text-xs text-[#5C5C66]">Awaiting publication</div>
        </div>

        <div className="bg-[#FFFFFF] p-6 rounded-3xl border-2 border-[#0A0A0A] shadow-ink space-y-2">
          <div className="flex items-center justify-between text-[#5C5C66]">
            <span className="text-xs font-mono font-bold uppercase">Pending Refunds</span>
            <RotateCcw className="w-4 h-4 text-[#FF3B1D]" />
          </div>
          <div className="text-3xl font-black text-[#0A0A0A]">{pendingRefunds.length}</div>
          <div className="text-xs text-[#5C5C66]">Requires policy review</div>
        </div>

        <div className="bg-[#FFFFFF] p-6 rounded-3xl border-2 border-[#0A0A0A] shadow-ink space-y-2">
          <div className="flex items-center justify-between text-[#5C5C66]">
            <span className="text-xs font-mono font-bold uppercase">Verified Vendors</span>
            <ShieldCheck className="w-4 h-4 text-[#16A34A]" />
          </div>
          <div className="text-3xl font-black text-[#0A0A0A]">
            {vendorRegistrations.filter((v) => v.verification_status === 'verified').length}
          </div>
          <div className="text-xs text-[#16A34A] font-bold">KYC cleared</div>
        </div>
      </div>

      {/* Queue 0: Vendor Onboarding & Aadhaar KYC Review */}
      <div className="bg-[#FFFFFF] rounded-3xl border-2 border-[#0A0A0A] shadow-ink p-6 sm:p-8 space-y-5">
        <div className="border-b-2 border-[#0A0A0A] pb-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h2 className="text-lg font-black text-[#0A0A0A]">
              Vendor KYC, Shop Location &amp; Product Catalog Queue
            </h2>
            <p className="text-xs text-[#5C5C66]">
              Inspect Aadhaar numbers, uploaded identity documents, shop addresses, and product image catalogs.
            </p>
          </div>
          <span className="text-xs font-mono font-bold text-[#0A0A0A]">
            {vendorRegistrations.length} SUBMISSIONS
          </span>
        </div>

        {vendorRegistrations.length === 0 ? (
          <div className="text-center py-8 text-xs text-[#5C5C66]">
            No vendor registrations submitted yet.
          </div>
        ) : (
          <div className="space-y-5">
            {vendorRegistrations.map((vendor) => (
              <div
                key={vendor.id}
                className="p-5 sm:p-6 rounded-2xl border-2 border-[#0A0A0A] bg-[#F7F7F5] space-y-4"
              >
                <div className="flex flex-col md:flex-row md:items-start justify-between gap-4 border-b border-[#E0E0DA] pb-4">
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="text-lg font-black text-[#0A0A0A]">
                        {vendor.business_name}
                      </h3>
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold uppercase border border-[#0A0A0A] ${
                          vendor.verification_status === 'verified'
                            ? 'bg-[#D4FF00] text-[#0A0A0A]'
                            : vendor.verification_status === 'rejected'
                            ? 'bg-[#FFF2EF] text-[#FF3B1D]'
                            : 'bg-[#FFFFFF] text-[#0A0A0A]'
                        }`}
                      >
                        {vendor.verification_status.replace('_', ' ')}
                      </span>
                    </div>
                    <div className="text-xs text-[#5C5C66]">
                      Owner: <strong className="text-[#0A0A0A]">{vendor.vendor_name}</strong> ·{' '}
                      {vendor.email} · {vendor.contact_phone}
                    </div>
                    <div className="text-xs font-semibold text-[#0A0A0A]">
                      Category: {vendor.business_category}
                      {vendor.gst_or_fssai ? ` · GST/FSSAI: ${vendor.gst_or_fssai}` : ''}
                    </div>
                  </div>

                  <AdminVendorDecision
                    registrationId={vendor.id}
                    currentStatus={vendor.verification_status}
                  />
                </div>

                {/* Location & Aadhaar Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                  <div className="p-4 rounded-xl bg-[#FFFFFF] border border-[#0A0A0A] space-y-1">
                    <div className="flex items-center gap-1.5 text-[10px] font-mono font-bold uppercase text-[#5C5C66]">
                      <MapPin className="w-3.5 h-3.5 text-[#0A0A0A]" />
                      Shop Location
                    </div>
                    <div className="font-bold text-[#0A0A0A]">{vendor.shop_location}</div>
                    <div className="text-[#5C5C66]">
                      {vendor.city}, {vendor.state} — {vendor.pincode}
                    </div>
                  </div>

                  <div className="p-4 rounded-xl bg-[#FFFFFF] border border-[#0A0A0A] flex items-center justify-between gap-3">
                    <div className="space-y-1">
                      <div className="flex items-center gap-1.5 text-[10px] font-mono font-bold uppercase text-[#5C5C66]">
                        <Fingerprint className="w-3.5 h-3.5 text-[#0A0A0A]" />
                        Aadhaar Verification
                      </div>
                      <div className="font-mono font-black text-sm text-[#0A0A0A]">
                        {maskAadharNumber(vendor.aadhar_number)}{' '}
                        <span className="text-[11px] font-normal text-[#5C5C66]">
                          ({vendor.aadhar_number})
                        </span>
                      </div>
                    </div>

                    {vendor.aadhar_card_url ? (
                      <a
                        href={vendor.aadhar_card_url}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#0A0A0A] text-[#D4FF00] text-[11px] font-bold shrink-0 hover:opacity-90"
                      >
                        View Aadhaar
                        <ExternalLink className="w-3 h-3" />
                      </a>
                    ) : (
                      <span className="text-[11px] font-mono text-[#5C5C66]">Demo Sample</span>
                    )}
                  </div>
                </div>

                {/* Submitted Product List */}
                {vendor.products && vendor.products.length > 0 && (
                  <div className="space-y-2">
                    <div className="text-[11px] font-mono font-bold uppercase text-[#5C5C66] flex items-center gap-1.5">
                      <Package className="w-3.5 h-3.5 text-[#0A0A0A]" />
                      Product Catalog ({vendor.products.length})
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                      {vendor.products.map((prod) => (
                        <div
                          key={prod.id}
                          className="p-3 rounded-xl bg-[#FFFFFF] border border-[#0A0A0A] flex items-center gap-3"
                        >
                          {prod.image_url ? (
                            <img
                              src={prod.image_url}
                              alt={prod.name}
                              className="w-12 h-12 rounded-lg object-cover border border-[#0A0A0A] shrink-0"
                            />
                          ) : (
                            <div className="w-12 h-12 rounded-lg bg-[#EFEFEB] border border-[#0A0A0A] flex items-center justify-center shrink-0">
                              <Package className="w-4 h-4 text-[#5C5C66]" />
                            </div>
                          )}
                          <div className="min-w-0">
                            <div className="font-bold text-xs text-[#0A0A0A] truncate">
                              {prod.name}
                            </div>
                            <div className="text-[11px] text-[#5C5C66] truncate">
                              {prod.category} · {formatPaiseToINR(prod.price_paise)}
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Queue 1: Event Submissions */}
      <div className="bg-[#FFFFFF] rounded-3xl border-2 border-[#0A0A0A] shadow-ink p-6 sm:p-8 space-y-5">
        <div className="border-b-2 border-[#0A0A0A] pb-3">
          <h2 className="text-lg font-black text-[#0A0A0A]">
            Exhibition Verification &amp; Publication Queue
          </h2>
          <p className="text-xs text-[#5C5C66]">
            Only approved and published events become discoverable to vendors in the marketplace.
          </p>
        </div>

        <div className="space-y-3">
          {events.map((event) => (
            <div
              key={event.id}
              className="p-5 rounded-2xl border-2 border-[#0A0A0A] bg-[#F7F7F5] flex flex-col sm:flex-row sm:items-center justify-between gap-4"
            >
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <h3 className="font-extrabold text-sm text-[#0A0A0A]">{event.title}</h3>
                  <span
                    className={`px-2 py-0.5 rounded text-[10px] font-mono font-bold uppercase border border-[#0A0A0A] ${
                      event.review_status === 'approved'
                        ? 'bg-[#D4FF00] text-[#0A0A0A]'
                        : 'bg-[#FFFFFF] text-[#0A0A0A]'
                    }`}
                  >
                    {event.review_status}
                  </span>
                </div>
                <div className="text-xs text-[#5C5C66]">
                  {event.venue_name}, {event.city} · Est. Footfall:{' '}
                  {event.expected_footfall?.toLocaleString('en-IN')}
                </div>
              </div>

              <div>
                <AdminEventDecision eventId={event.id} currentStatus={event.review_status} />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Queue 2: Refund Requests */}
      <div className="bg-[#FFFFFF] rounded-3xl border-2 border-[#0A0A0A] shadow-ink p-6 sm:p-8 space-y-5">
        <div className="border-b-2 border-[#0A0A0A] pb-3">
          <h2 className="text-lg font-black text-[#0A0A0A]">Vendor Refund Requests Queue</h2>
          <p className="text-xs text-[#5C5C66]">
            Approved refunds initiate gateway refunds back to the vendor&apos;s source account.
          </p>
        </div>

        {refunds.length === 0 ? (
          <div className="text-center py-8 text-xs text-[#5C5C66]">
            No refund requests pending review.
          </div>
        ) : (
          <div className="space-y-3">
            {refunds.map((refund) => (
              <div
                key={refund.id}
                className="p-5 rounded-2xl border-2 border-[#0A0A0A] bg-[#F7F7F5] flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div className="space-y-1">
                  <div className="font-extrabold text-sm text-[#0A0A0A]">
                    Booking #{refund.booking_id.slice(0, 8)} · Amount:{' '}
                    {formatPaiseToINR(refund.amount_paise)}
                  </div>
                  <div className="text-xs text-[#5C5C66]">
                    Reason: <strong className="text-[#0A0A0A]">{refund.reason}</strong>
                  </div>
                  <div className="text-xs text-[#5C5C66]">
                    Requested on {formatDateOnly(refund.created_at)}
                  </div>
                </div>

                <div>
                  <AdminRefundDecision refundId={refund.id} currentStatus={refund.status} />
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
