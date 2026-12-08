// src/app/admin/page.tsx
import Link from 'next/link';
import { DataService, isSupabaseServiceConfigured } from '@/services/dataService';
import { getSession, maskAadharNumber } from '@/lib/auth';
import { formatPaiseToINR, formatDateOnly } from '@/lib/utils';
import { AdminEventDecision } from '@/components/admin/AdminEventDecision';
import { AdminRefundDecision } from '@/components/admin/AdminRefundDecision';
import { AdminVendorDecision } from '@/components/admin/AdminVendorDecision';
import { AdminPassIssuer } from '@/components/admin/AdminPassIssuer';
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
  Building2,
  Ticket,
} from 'lucide-react';

export const dynamic = 'force-dynamic';

export default async function AdminDashboardPage() {
  const session = await getSession();

  if (!session || session.role !== 'admin') {
    return (
      <div className="min-h-[75vh] flex items-center justify-center px-4 py-14 bg-grid-pattern">
        <div className="max-w-md w-full bg-[#FFFFFF] rounded-3xl border-2 border-[#0B1F5B] shadow-ink-lg p-8 text-center space-y-5">
          <div className="w-12 h-12 rounded-2xl bg-[#0B1F5B] text-[#D6A63A] border-2 border-[#0B1F5B] flex items-center justify-center mx-auto">
            <Lock className="w-6 h-6" />
          </div>
          <div className="space-y-1.5">
            <h1 className="text-2xl font-black text-[#0B1F5B]">Restricted Area</h1>
            <p className="text-xs text-[#5C657E] leading-relaxed">
              This operations page is restricted to authorized Event.updates administrators.
            </p>
          </div>
          <Link
            href="/"
            className="w-full py-3.5 px-5 rounded-xl bg-[#0B1F5B] hover:bg-[#D6A63A] text-[#FFFFFF] hover:text-[#0B1F5B] border-2 border-[#0B1F5B] text-xs font-extrabold flex items-center justify-center gap-2 transition-colors shadow-ink-sm"
          >
            Return to Home
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>
    );
  }

  const [vendorRegistrations, organizers, events, passes, refunds] = await Promise.all([
    DataService.getAllVendorRegistrations(),
    DataService.getAllOrganizerAccounts(),
    DataService.getAdminEvents(),
    DataService.getAllPasses(),
    DataService.getAllRefundRequests(),
  ]);

  const pendingVendors = vendorRegistrations.filter(
    (v) => v.verification_status === 'pending_review'
  );
  const pendingEvents = events.filter((e) => e.review_status === 'pending_review');
  const issuedPasses = passes.filter((p) => p.pass_status === 'issued');
  const pendingRefunds = refunds.filter((r) => r.status === 'requested');

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-10">
      {/* Admin Header */}
      <div className="bg-[#0B1F5B] text-[#FFFFFF] rounded-3xl p-6 sm:p-8 border-2 border-[#0B1F5B] shadow-ink flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="px-3 py-0.5 rounded-full bg-[#D6A63A] text-[#0B1F5B] text-[10px] font-mono font-black uppercase">
              Admin Command Center
            </span>
            <span className="text-xs font-mono text-[#D6DDF0]">
              Signed in as {session.email}
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black text-[#FFFFFF] mt-2">
            Event.updates Vendor, Organizer &amp; Pass Console
          </h1>
          <p className="text-xs sm:text-sm text-[#D6DDF0] mt-1">
            Interconnected control over Vendor KYC, Organizer locations &amp; stall setups, Event approvals, and Digital Stall Passes.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <Link
            href="/organizer"
            className="px-3.5 py-2 rounded-xl bg-[#D6A63A] text-[#0B1F5B] text-xs font-black hover:bg-[#FFFFFF] transition-colors"
          >
            Organizer View ↗
          </Link>
          <span className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-[#07143D] border border-[#D6A63A] text-[11px] font-mono font-bold text-[#D6A63A]">
            {isSupabaseServiceConfigured() ? '● SUPABASE LIVE' : '● SANDBOX MODE'}
          </span>
        </div>
      </div>

      {/* Metrics */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-4 sm:gap-5">
        <div className="bg-[#D6A63A] text-[#0B1F5B] p-5 rounded-3xl border-2 border-[#0B1F5B] shadow-ink space-y-1.5">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-mono font-bold uppercase">Vendor KYC</span>
            <Store className="w-4 h-4" />
          </div>
          <div className="text-2xl sm:text-3xl font-black">{pendingVendors.length}</div>
          <div className="text-xs font-bold opacity-85">
            {vendorRegistrations.length} total vendors
          </div>
        </div>

        <div className="bg-[#FFFFFF] p-5 rounded-3xl border-2 border-[#0B1F5B] shadow-ink space-y-1.5">
          <div className="flex items-center justify-between text-[#5C657E]">
            <span className="text-[11px] font-mono font-bold uppercase">Organizers</span>
            <Building2 className="w-4 h-4 text-[#0B1F5B]" />
          </div>
          <div className="text-2xl sm:text-3xl font-black text-[#0B1F5B]">{organizers.length}</div>
          <div className="text-xs text-[#5C657E]">Active venue partners</div>
        </div>

        <div className="bg-[#FFFFFF] p-5 rounded-3xl border-2 border-[#0B1F5B] shadow-ink space-y-1.5">
          <div className="flex items-center justify-between text-[#5C657E]">
            <span className="text-[11px] font-mono font-bold uppercase">Pending Events</span>
            <Calendar className="w-4 h-4 text-[#0B1F5B]" />
          </div>
          <div className="text-2xl sm:text-3xl font-black text-[#0B1F5B]">{pendingEvents.length}</div>
          <div className="text-xs text-[#5C657E]">{events.length} total events</div>
        </div>

        <div className="bg-[#FFFFFF] p-5 rounded-3xl border-2 border-[#0B1F5B] shadow-ink space-y-1.5">
          <div className="flex items-center justify-between text-[#5C657E]">
            <span className="text-[11px] font-mono font-bold uppercase">Issued Passes</span>
            <Ticket className="w-4 h-4 text-[#16A34A]" />
          </div>
          <div className="text-2xl sm:text-3xl font-black text-[#0B1F5B]">{issuedPasses.length}</div>
          <div className="text-xs text-[#16A34A] font-bold">{passes.length} total applications</div>
        </div>

        <div className="bg-[#FFFFFF] p-5 rounded-3xl border-2 border-[#0B1F5B] shadow-ink space-y-1.5 col-span-2 lg:col-span-1">
          <div className="flex items-center justify-between text-[#5C657E]">
            <span className="text-[11px] font-mono font-bold uppercase">Refunds</span>
            <RotateCcw className="w-4 h-4 text-[#B91C1C]" />
          </div>
          <div className="text-2xl sm:text-3xl font-black text-[#0B1F5B]">{pendingRefunds.length}</div>
          <div className="text-xs text-[#5C657E]">Requires policy review</div>
        </div>
      </div>

      {/* Queue 0: Interconnected Vendor Stall Pass Center */}
      <div className="bg-[#FFFFFF] rounded-3xl border-2 border-[#0B1F5B] shadow-ink p-6 sm:p-8 space-y-5">
        <div className="border-b-2 border-[#0B1F5B] pb-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h2 className="text-lg font-black text-[#0B1F5B]">
              Vendor Stall Pass Issuance &amp; Registry
            </h2>
            <p className="text-xs text-[#5C657E]">
              Issue digital stall passes directly to verified vendors or track organizer-issued passes across all Chennai events.
            </p>
          </div>
          <span className="text-xs font-mono font-bold text-[#0B1F5B]">
            {issuedPasses.length} ACTIVE PASSES
          </span>
        </div>

        <AdminPassIssuer events={events} vendors={vendorRegistrations} />

        {passes.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
            {passes.map((p) => (
              <div
                key={p.id}
                className="p-4 rounded-2xl bg-[#EEF1F9] border-2 border-[#0B1F5B] flex flex-col justify-between gap-2"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="px-2.5 py-0.5 rounded-full bg-[#0B1F5B] text-[#D6A63A] font-mono text-[10px] font-black">
                    {p.pass_code} {p.stall_number ? `· ${p.stall_number}` : ''}
                  </span>
                  <span
                    className={`px-2 py-0.5 rounded-full text-[10px] font-mono font-bold uppercase ${
                      p.pass_status === 'issued'
                        ? 'bg-[#DCFCE7] text-[#166534]'
                        : 'bg-[#FEF3C7] text-[#92400E]'
                    }`}
                  >
                    {p.pass_status === 'issued' ? 'Issued' : p.application_status}
                  </span>
                </div>
                <div className="text-sm font-black text-[#0B1F5B]">
                  {p.business_name} ({p.vendor_name})
                </div>
                <div className="text-xs text-[#5C657E]">
                  {p.event_title} · {p.venue_name}, {p.city} · {p.stall_type_name}
                </div>
                <div className="text-[11px] font-mono text-[#5C657E]">
                  {p.vendor_email} {p.issued_by ? `· Issued by ${p.issued_by}` : ''}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Queue 1: Vendor Onboarding & Aadhaar KYC Review */}
      <div className="bg-[#FFFFFF] rounded-3xl border-2 border-[#0B1F5B] shadow-ink p-6 sm:p-8 space-y-5">
        <div className="border-b-2 border-[#0B1F5B] pb-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h2 className="text-lg font-black text-[#0B1F5B]">
              Vendor KYC, Shop Location &amp; Product Catalog Queue
            </h2>
            <p className="text-xs text-[#5C657E]">
              Inspect Aadhaar numbers, uploaded identity documents, shop addresses, and product image catalogs.
            </p>
          </div>
          <span className="text-xs font-mono font-bold text-[#0B1F5B]">
            {vendorRegistrations.length} SUBMISSIONS
          </span>
        </div>

        {vendorRegistrations.length === 0 ? (
          <div className="text-center py-8 text-xs text-[#5C657E]">
            No vendor registrations submitted yet.
          </div>
        ) : (
          <div className="space-y-5">
            {vendorRegistrations.map((vendor) => (
              <div
                key={vendor.id}
                className="p-5 sm:p-6 rounded-2xl border-2 border-[#0B1F5B] bg-[#EEF1F9] space-y-4"
              >
                <div className="flex flex-col md:flex-row md:items-start justify-between gap-4 border-b border-[#D4DCF0] pb-4">
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="text-lg font-black text-[#0B1F5B]">
                        {vendor.business_name}
                      </h3>
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold uppercase border border-[#0B1F5B] ${
                          vendor.verification_status === 'verified'
                            ? 'bg-[#D6A63A] text-[#0B1F5B]'
                            : vendor.verification_status === 'rejected'
                            ? 'bg-[#FEE2E2] text-[#991B1B]'
                            : 'bg-[#FFFFFF] text-[#0B1F5B]'
                        }`}
                      >
                        {vendor.verification_status.replace('_', ' ')}
                      </span>
                    </div>
                    <div className="text-xs text-[#5C657E]">
                      Owner: <strong className="text-[#0B1F5B]">{vendor.vendor_name}</strong> ·{' '}
                      {vendor.email} · {vendor.contact_phone}
                    </div>
                    <div className="text-xs font-semibold text-[#0B1F5B]">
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
                  <div className="p-4 rounded-xl bg-[#FFFFFF] border border-[#0B1F5B] space-y-1">
                    <div className="flex items-center gap-1.5 text-[10px] font-mono font-bold uppercase text-[#5C657E]">
                      <MapPin className="w-3.5 h-3.5 text-[#0B1F5B]" />
                      Shop Location
                    </div>
                    <div className="font-bold text-[#0B1F5B]">{vendor.shop_location}</div>
                    <div className="text-[#5C657E]">
                      {vendor.city}, {vendor.state} — {vendor.pincode}
                    </div>
                  </div>

                  <div className="p-4 rounded-xl bg-[#FFFFFF] border border-[#0B1F5B] flex items-center justify-between gap-3">
                    <div className="space-y-1">
                      <div className="flex items-center gap-1.5 text-[10px] font-mono font-bold uppercase text-[#5C657E]">
                        <Fingerprint className="w-3.5 h-3.5 text-[#0B1F5B]" />
                        Aadhaar Verification
                      </div>
                      <div className="font-mono font-black text-sm text-[#0B1F5B]">
                        {maskAadharNumber(vendor.aadhar_number)}{' '}
                        <span className="text-[11px] font-normal text-[#5C657E]">
                          ({vendor.aadhar_number})
                        </span>
                      </div>
                    </div>

                    {vendor.aadhar_card_url ? (
                      <a
                        href={vendor.aadhar_card_url}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#0B1F5B] text-[#D6A63A] text-[11px] font-bold shrink-0 hover:opacity-90"
                      >
                        View Aadhaar
                        <ExternalLink className="w-3 h-3" />
                      </a>
                    ) : (
                      <span className="text-[11px] font-mono text-[#5C657E]">Demo Sample</span>
                    )}
                  </div>
                </div>

                {/* Submitted Product List */}
                {vendor.products && vendor.products.length > 0 && (
                  <div className="space-y-2">
                    <div className="text-[11px] font-mono font-bold uppercase text-[#5C657E] flex items-center gap-1.5">
                      <Package className="w-3.5 h-3.5 text-[#0B1F5B]" />
                      Product Catalog ({vendor.products.length})
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                      {vendor.products.map((prod) => (
                        <div
                          key={prod.id}
                          className="p-3 rounded-xl bg-[#FFFFFF] border border-[#0B1F5B] flex items-center gap-3"
                        >
                          {prod.image_url ? (
                            <img
                              src={prod.image_url}
                              alt={prod.name}
                              className="w-12 h-12 rounded-lg object-cover border border-[#0B1F5B] shrink-0"
                            />
                          ) : (
                            <div className="w-12 h-12 rounded-lg bg-[#EEF1F9] border border-[#0B1F5B] flex items-center justify-center shrink-0">
                              <Package className="w-4 h-4 text-[#5C657E]" />
                            </div>
                          )}
                          <div className="min-w-0">
                            <div className="font-bold text-xs text-[#0B1F5B] truncate">
                              {prod.name}
                            </div>
                            <div className="text-[11px] text-[#5C657E] truncate">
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

      {/* Queue 2: Organizer Profiles & Exhibition Verification */}
      <div className="bg-[#FFFFFF] rounded-3xl border-2 border-[#0B1F5B] shadow-ink p-6 sm:p-8 space-y-5">
        <div className="border-b-2 border-[#0B1F5B] pb-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h2 className="text-lg font-black text-[#0B1F5B]">
              Organizer Profiles &amp; Event Publication Queue
            </h2>
            <p className="text-xs text-[#5C657E]">
              Inspect organizer venue locations and stall capacities; approve events to make them live for vendor passes.
            </p>
          </div>
          <span className="text-xs font-mono font-bold text-[#0B1F5B]">
            {organizers.length} ORGANIZERS · {events.length} EVENTS
          </span>
        </div>

        {organizers.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {organizers.map((org) => (
              <div
                key={org.id}
                className="p-4 rounded-2xl bg-[#EEF1F9] border-2 border-[#0B1F5B] space-y-1.5"
              >
                <div className="text-sm font-black text-[#0B1F5B]">{org.organization_name}</div>
                <div className="text-xs text-[#5C657E]">
                  {org.contact_person} · {org.email} {org.contact_phone ? `· ${org.contact_phone}` : ''}
                </div>
                <div className="text-xs font-semibold text-[#0B1F5B] flex items-center gap-1">
                  <MapPin className="w-3.5 h-3.5 text-[#D6A63A] shrink-0" />
                  <span>
                    {org.primary_location || org.address || 'Location pending'}, {org.city}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}

        <div className="space-y-3">
          {events.map((event) => (
            <div
              key={event.id}
              className="p-5 rounded-2xl border-2 border-[#0B1F5B] bg-[#EEF1F9] flex flex-col sm:flex-row sm:items-center justify-between gap-4"
            >
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="font-extrabold text-sm text-[#0B1F5B]">{event.title}</h3>
                  <span
                    className={`px-2 py-0.5 rounded text-[10px] font-mono font-bold uppercase border border-[#0B1F5B] ${
                      event.review_status === 'approved'
                        ? 'bg-[#D6A63A] text-[#0B1F5B]'
                        : 'bg-[#FFFFFF] text-[#0B1F5B]'
                    }`}
                  >
                    {event.review_status}
                  </span>
                </div>
                <div className="text-xs text-[#5C657E]">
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

      {/* Queue 3: Refund Requests */}
      <div className="bg-[#FFFFFF] rounded-3xl border-2 border-[#0B1F5B] shadow-ink p-6 sm:p-8 space-y-5">
        <div className="border-b-2 border-[#0B1F5B] pb-3">
          <h2 className="text-lg font-black text-[#0B1F5B]">Vendor Refund Requests Queue</h2>
          <p className="text-xs text-[#5C657E]">
            Approved refunds initiate gateway refunds back to the vendor&apos;s source account.
          </p>
        </div>

        {refunds.length === 0 ? (
          <div className="text-center py-8 text-xs text-[#5C657E]">
            No refund requests pending review.
          </div>
        ) : (
          <div className="space-y-3">
            {refunds.map((refund) => (
              <div
                key={refund.id}
                className="p-5 rounded-2xl border-2 border-[#0B1F5B] bg-[#EEF1F9] flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div className="space-y-1">
                  <div className="font-extrabold text-sm text-[#0B1F5B]">
                    Booking #{refund.booking_id.slice(0, 8)} · Amount:{' '}
                    {formatPaiseToINR(refund.amount_paise)}
                  </div>
                  <div className="text-xs text-[#5C657E]">
                    Reason: <strong className="text-[#0B1F5B]">{refund.reason}</strong>
                  </div>
                  <div className="text-xs text-[#5C657E]">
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
