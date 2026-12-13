// src/app/admin/page.tsx
import Link from 'next/link';
import { DataService, isSupabaseServiceConfigured } from '@/services/dataService';
import { getSession, maskAadharNumber } from '@/lib/auth';
import { formatPaiseToINR, formatDateOnly } from '@/lib/utils';
import { AdminEventDecision } from '@/components/admin/AdminEventDecision';
import { AdminVendorDecision } from '@/components/admin/AdminVendorDecision';
import { AdminPassIssuer } from '@/components/admin/AdminPassIssuer';
import { AdminEventCreator } from '@/components/admin/AdminEventCreator';
import { AdminApplicationConnector } from '@/components/admin/AdminApplicationConnector';
import { AdminVendorManagerModal } from '@/components/admin/AdminVendorManagerModal';
import { AdminOrganizerManagerModal } from '@/components/admin/AdminOrganizerManagerModal';
import { AdminOrganizerDecision } from '@/components/admin/AdminOrganizerDecision';
import { AdminEventEditModal } from '@/components/admin/AdminEventEditModal';
import { AdminPassEditModal } from '@/components/admin/AdminPassEditModal';
import {
  ShieldCheck,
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
      <div className="min-h-[75vh] flex items-center justify-center px-4 py-14">
        <div className="max-w-md w-full silk-glass-card rounded-3xl p-8 text-center space-y-5">
          <div className="w-12 h-12 rounded-2xl btn-gold-silk flex items-center justify-center mx-auto">
            <Lock className="w-6 h-6 text-[#07143D]" />
          </div>
          <div className="space-y-2">
            <h1 className="text-2xl sm:text-3xl font-black text-[#FFFFFF]">
              Restricted{' '}
              <span className="text-gold-gradient">
                Command Area
              </span>
            </h1>
            <p className="text-xs text-[#C8D3EE] leading-relaxed">
              This operations page is restricted to authorized Event.updates administrators.
            </p>
          </div>
          <Link
            href="/"
            className="w-full py-3.5 px-5 rounded-full btn-gold-silk text-xs font-extrabold flex items-center justify-center gap-2 transition-all"
          >
            Return to Home
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>
    );
  }

  const [vendorRegistrations, organizers, events, passes] = await Promise.all([
    DataService.getAllVendorRegistrations(),
    DataService.getAllOrganizerAccounts(),
    DataService.getAllOrganizerEvents(),
    DataService.getAllPasses(),
  ]);

  const pendingVendors = vendorRegistrations.filter(
    (v) => v.verification_status === 'pending_review'
  );
  const pendingEvents = events.filter((e) => e.review_status === 'pending_review');
  const pendingApplications = passes.filter((p) => p.application_status === 'pending');
  const issuedPasses = passes.filter((p) => p.pass_status === 'issued');

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-10">
      {/* Admin Header */}
      <div className="bg-gradient-to-br from-[#0B1F5B]/82 via-[#040919]/92 to-[#02040A]/96 backdrop-blur-2xl border border-[#DDB24A]/45 shadow-[0_24px_65px_rgba(0,0,0,0.92),0_0_32px_rgba(11,31,91,0.45)] rounded-[28px] p-6 sm:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-6 relative overflow-hidden">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-12 -top-12 w-56 h-56 rounded-full bg-[#DDB24A]/12 blur-2xl"
        />
        <div className="relative z-10">
          <div className="flex flex-wrap items-center gap-2.5">
            <span className="px-3.5 py-1 rounded-full btn-gold-silk text-[10px] font-mono font-black uppercase tracking-wider">
              ✦ Admin Console
            </span>
            <span className="text-xs font-mono text-[#C8D3EE]">
              {session.email}
            </span>
          </div>
          <h1 className="text-2xl sm:text-4xl font-black text-[#FFFFFF] mt-2.5 tracking-tight">
            Admin{' '}
            <span className="text-gold-gradient">
              Control Console
            </span>
          </h1>
          <p className="text-xs sm:text-sm text-[#C8D3EE] mt-1">
            Manage vendors, organizers, events, and stall passes.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0 relative z-10">
          <Link
            href="/organizer"
            className="px-4 py-2 rounded-full btn-gold-silk text-xs font-black transition-all"
          >
            Organizer View ↗
          </Link>
          <span className="inline-flex items-center gap-2 px-3.5 py-2 rounded-full bg-[#040A1E]/80 border border-[#DDB24A]/45 text-[11px] font-mono font-bold text-[#DDB24A]">
            {isSupabaseServiceConfigured() ? '● LIVE' : '● SANDBOX'}
          </span>
        </div>
      </div>

      {/* Metrics */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
        <div className="bg-gradient-to-br from-[#F7E3A8] via-[#DDB24A] to-[#B98B2A] text-[#07143D] p-5 rounded-[24px] shadow-[0_18px_40px_-10px_rgba(221,178,74,0.45)] space-y-1.5">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-mono font-bold uppercase">Vendors</span>
            <Store className="w-4 h-4" />
          </div>
          <div className="text-2xl sm:text-3xl font-black">{pendingVendors.length}</div>
          <div className="text-xs font-bold opacity-85">
            {vendorRegistrations.length} total
          </div>
        </div>

        <div className="bg-gradient-to-br from-[#0B1F5B]/82 via-[#040919]/92 to-[#02040A]/96 backdrop-blur-2xl border border-[#DDB24A]/40 p-5 rounded-[24px] space-y-1.5">
          <div className="flex items-center justify-between text-[#C8D3EE]">
            <span className="text-[11px] font-mono font-bold uppercase">Organizers</span>
            <Building2 className="w-4 h-4 text-[#DDB24A]" />
          </div>
          <div className="text-2xl sm:text-3xl font-black text-[#FFFFFF]">{organizers.length}</div>
          <div className="text-xs text-[#B8C4E0]">Venue partners</div>
        </div>

        <div className="bg-gradient-to-br from-[#0B1F5B]/82 via-[#040919]/92 to-[#02040A]/96 backdrop-blur-2xl border border-[#DDB24A]/40 p-5 rounded-[24px] space-y-1.5">
          <div className="flex items-center justify-between text-[#C8D3EE]">
            <span className="text-[11px] font-mono font-bold uppercase">Events</span>
            <Calendar className="w-4 h-4 text-[#DDB24A]" />
          </div>
          <div className="text-2xl sm:text-3xl font-black text-[#FFFFFF]">{pendingEvents.length}</div>
          <div className="text-xs text-[#B8C4E0]">{events.length} total</div>
        </div>

        <div className="bg-gradient-to-br from-[#0B1F5B]/82 via-[#040919]/92 to-[#02040A]/96 backdrop-blur-2xl border border-[#DDB24A]/40 p-5 rounded-[24px] space-y-1.5">
          <div className="flex items-center justify-between text-[#C8D3EE]">
            <span className="text-[11px] font-mono font-bold uppercase">Passes</span>
            <Ticket className="w-4 h-4 text-[#4ADE80]" />
          </div>
          <div className="text-2xl sm:text-3xl font-black text-[#FFFFFF]">{issuedPasses.length}</div>
          <div className="text-xs text-[#4ADE80] font-bold">{passes.length} applications</div>
        </div>
      </div>

      {/* Queue 0: Vendor Event Applications (Connect to Event) & Pass Center */}
      <div className="bg-gradient-to-br from-[#0B1F5B]/82 via-[#040919]/92 to-[#02040A]/96 backdrop-blur-2xl border border-[#DDB24A]/45 shadow-[0_24px_65px_rgba(0,0,0,0.92),0_0_32px_rgba(11,31,91,0.45)] rounded-[28px] p-6 sm:p-8 space-y-6">
        <div className="border-b border-[#DDB24A]/25 pb-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h2 className="text-lg sm:text-xl font-black text-[#FFFFFF]">
              Vendor Applications &amp;{' '}
              <span className="text-gold-gradient">
                Event Connections
              </span>
            </h2>
            <p className="text-xs text-[#B8C4E0]">
              Connect vendor applications to events based on stall availability, or assign vendors to more events.
            </p>
          </div>
          <span className="text-xs font-mono font-bold text-[#DDB24A]">
            {pendingApplications.length} PENDING · {issuedPasses.length} CONNECTED
          </span>
        </div>

        {/* Pending Vendor Applications Queue */}
        {pendingApplications.length > 0 && (
          <div className="space-y-3">
            <div className="text-xs font-mono font-bold uppercase tracking-wider text-[#DDB24A]">
              Pending Vendor Applications ({pendingApplications.length})
            </div>
            {pendingApplications.map((p) => (
              <div
                key={p.id}
                className="p-5 rounded-2xl silk-glass-soft flex flex-col lg:flex-row lg:items-center justify-between gap-4"
              >
                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="px-2.5 py-0.5 rounded-full btn-gold-silk font-mono text-[10px] font-black">
                      {p.pass_code}
                    </span>
                    <span className="px-2.5 py-0.5 rounded-full bg-[#DDB24A]/20 text-[#F7E3A8] border border-[#DDB24A]/40 text-[10px] font-mono font-bold uppercase">
                      Pending Connection
                    </span>
                  </div>
                  <div className="text-base font-black text-[#FFFFFF]">
                    {p.business_name} ({p.vendor_name})
                  </div>
                  <div className="text-xs text-[#C8D3EE]">
                    Requested: <strong className="text-[#DDB24A]">{p.event_title}</strong> · {p.stall_type_name} × {p.quantity}
                  </div>
                  <div className="text-[11px] font-mono text-[#B8C4E0]">
                    {p.vendor_email} {p.vendor_phone ? `· ${p.vendor_phone}` : ''}
                    {p.vendor_shop_location ? ` · Shop: ${p.vendor_shop_location}` : ''}
                    {p.message ? ` · Products: ${p.message}` : ''}
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <AdminPassEditModal pass={p} events={events} />
                  <AdminApplicationConnector pass={p} events={events} />
                </div>
              </div>
            ))}
          </div>
        )}

        <AdminPassIssuer events={events} vendors={vendorRegistrations} />

        {issuedPasses.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
            {issuedPasses.map((p) => (
              <div
                key={p.id}
                className="p-4 rounded-2xl silk-glass-soft flex flex-col justify-between gap-2"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="px-2.5 py-0.5 rounded-full btn-gold-silk font-mono text-[10px] font-black">
                    {p.pass_code} {p.stall_number ? `· ${p.stall_number}` : ''}
                  </span>
                  <div className="flex items-center gap-2">
                    <AdminPassEditModal pass={p} events={events} />
                    <span className="px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold uppercase bg-emerald-500/20 text-emerald-200 border border-emerald-400/40">
                      Connected &amp; Issued
                    </span>
                  </div>
                </div>
                <div className="text-sm font-black text-[#FFFFFF]">
                  {p.business_name} ({p.vendor_name})
                </div>
                <div className="text-xs text-[#C8D3EE]">
                  {p.event_title} · {p.venue_name}, {p.city} · {p.stall_type_name}
                </div>
                <div className="flex items-center justify-between gap-2 text-[11px] font-mono text-[#B8C4E0]">
                  <span>
                    {p.vendor_email} {p.issued_by ? `· By ${p.issued_by}` : ''}
                  </span>
                  {p.venue_map_url && (
                    <a
                      href={p.venue_map_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-[#DDB24A] hover:text-[#F7E3A8] font-bold"
                    >
                      Map <ExternalLink className="w-3 h-3" />
                    </a>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Queue 1: Vendor Onboarding & Aadhaar Review */}
      <div className="bg-gradient-to-br from-[#0B1F5B]/82 via-[#040919]/92 to-[#02040A]/96 backdrop-blur-2xl border border-[#DDB24A]/45 shadow-[0_24px_65px_rgba(0,0,0,0.92),0_0_32px_rgba(11,31,91,0.45)] rounded-[28px] p-6 sm:p-8 space-y-5">
        <div className="border-b border-[#DDB24A]/25 pb-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h2 className="text-lg sm:text-xl font-black text-[#FFFFFF]">
              Vendor Verification, Shop Location &amp;{' '}
              <span className="text-gold-gradient">
                Product Catalog Queue
              </span>
            </h2>
            <p className="text-xs text-[#B8C4E0]">
              Inspect Aadhaar numbers, uploaded identity documents, shop addresses, and product image catalogs.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <span className="text-xs font-mono font-bold text-[#DDB24A]">
              {vendorRegistrations.length} SUBMISSIONS
            </span>
            <AdminVendorManagerModal />
          </div>
        </div>

        {vendorRegistrations.length === 0 ? (
          <div className="text-center py-8 text-xs text-[#B8C4E0]">
            No vendor registrations submitted yet.
          </div>
        ) : (
          <div className="space-y-5">
            {vendorRegistrations.map((vendor) => (
              <div
                key={vendor.id}
                className="p-5 sm:p-6 rounded-2xl silk-glass-soft space-y-4"
              >
                <div className="flex flex-col md:flex-row md:items-start justify-between gap-4 border-b border-[#DDB24A]/20 pb-4">
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="text-lg font-black text-[#FFFFFF]">
                        {vendor.business_name}
                      </h3>
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold uppercase ${
                          vendor.verification_status === 'verified'
                            ? 'btn-gold-silk'
                            : vendor.verification_status === 'rejected'
                            ? 'bg-red-500/20 text-red-200 border border-red-400/40'
                            : 'bg-white/10 text-[#F7E3A8] border border-[#DDB24A]/40'
                        }`}
                      >
                        {vendor.verification_status.replace('_', ' ')}
                      </span>
                    </div>
                    <div className="text-xs text-[#B8C4E0]">
                      Owner: <strong className="text-[#FFFFFF]">{vendor.vendor_name}</strong> ·{' '}
                      {vendor.email} · {vendor.contact_phone}
                    </div>
                    <div className="text-xs font-semibold text-[#DDB24A]">
                      Category: {vendor.business_category}
                      {vendor.gst_or_fssai ? ` · GST/FSSAI: ${vendor.gst_or_fssai}` : ''}
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <AdminVendorManagerModal vendor={vendor} />
                    <AdminVendorDecision
                      registrationId={vendor.id}
                      currentStatus={vendor.verification_status}
                    />
                  </div>
                </div>

                {/* Location & Aadhaar Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                  <div className="p-4 rounded-xl bg-[#040A1E]/70 border border-[#DDB24A]/25 space-y-1">
                    <div className="flex items-center gap-1.5 text-[10px] font-mono font-bold uppercase text-[#DDB24A]">
                      <MapPin className="w-3.5 h-3.5 text-[#DDB24A]" />
                      Shop Location
                    </div>
                    <div className="font-bold text-[#FFFFFF]">{vendor.shop_location}</div>
                    <div className="text-[#B8C4E0]">
                      {vendor.city}, {vendor.state} — {vendor.pincode}
                    </div>
                  </div>

                  <div className="p-4 rounded-xl bg-[#040A1E]/70 border border-[#DDB24A]/25 flex items-center justify-between gap-3">
                    <div className="space-y-1">
                      <div className="flex items-center gap-1.5 text-[10px] font-mono font-bold uppercase text-[#DDB24A]">
                        <Fingerprint className="w-3.5 h-3.5 text-[#DDB24A]" />
                        Aadhaar Verification
                      </div>
                      <div className="font-mono font-black text-sm text-[#FFFFFF]">
                        {maskAadharNumber(vendor.aadhar_number)}{' '}
                        <span className="text-[11px] font-normal text-[#B8C4E0]">
                          ({vendor.aadhar_number})
                        </span>
                      </div>
                    </div>

                    {vendor.aadhar_card_url ? (
                      <a
                        href={vendor.aadhar_card_url}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full btn-gold-silk text-[11px] font-bold shrink-0 hover:opacity-95"
                      >
                        View Aadhaar
                        <ExternalLink className="w-3 h-3" />
                      </a>
                    ) : (
                      <span className="text-[11px] font-mono text-[#B8C4E0]">Demo Sample</span>
                    )}
                  </div>
                </div>

                {/* Submitted Product List */}
                {vendor.products && vendor.products.length > 0 && (
                  <div className="space-y-2">
                    <div className="text-[11px] font-mono font-bold uppercase text-[#DDB24A] flex items-center gap-1.5">
                      <Package className="w-3.5 h-3.5 text-[#DDB24A]" />
                      Product Catalog ({vendor.products.length})
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                      {vendor.products.map((prod) => (
                        <div
                          key={prod.id}
                          className="p-3 rounded-xl bg-[#040A1E]/70 border border-[#DDB24A]/25 flex items-center gap-3"
                        >
                          {prod.image_url ? (
                            <img
                              src={prod.image_url}
                              alt={prod.name}
                              className="w-12 h-12 rounded-lg object-cover border border-[#DDB24A]/40 shrink-0"
                            />
                          ) : (
                            <div className="w-12 h-12 rounded-lg bg-[#0B1F5B]/80 border border-[#DDB24A]/30 flex items-center justify-center shrink-0">
                              <Package className="w-4 h-4 text-[#DDB24A]" />
                            </div>
                          )}
                          <div className="min-w-0">
                            <div className="font-bold text-xs text-[#FFFFFF] truncate">
                              {prod.name}
                            </div>
                            <div className="text-[11px] text-[#B8C4E0] truncate">
                              {prod.category} · <span className="text-[#DDB24A]">{formatPaiseToINR(prod.price_paise)}</span>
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
      <div className="bg-gradient-to-br from-[#0B1F5B]/82 via-[#040919]/92 to-[#02040A]/96 backdrop-blur-2xl border border-[#DDB24A]/45 shadow-[0_24px_65px_rgba(0,0,0,0.92),0_0_32px_rgba(11,31,91,0.45)] rounded-[28px] p-6 sm:p-8 space-y-5">
        <div className="border-b border-[#DDB24A]/25 pb-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h2 className="text-lg sm:text-xl font-black text-[#FFFFFF]">
              Organizer Profiles &amp;{' '}
              <span className="text-gold-gradient">
                Event Publication Queue
              </span>
            </h2>
            <p className="text-xs text-[#B8C4E0]">
              Inspect organizer venue locations and stall capacities; approve events to make them live for vendor passes.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <span className="text-xs font-mono font-bold text-[#DDB24A]">
              {organizers.length} ORGANIZERS · {events.length} EVENTS
            </span>
            <AdminOrganizerManagerModal />
          </div>
        </div>

        <AdminEventCreator />

        {organizers.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {organizers.map((org) => (
              <div
                key={org.id}
                className="p-4 rounded-2xl silk-glass-soft space-y-2.5 flex flex-col justify-between"
              >
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <div className="text-sm font-black text-[#FFFFFF]">{org.organization_name}</div>
                    <span
                      className={`px-2 py-0.5 rounded-full text-[9px] font-mono font-bold uppercase ${
                        org.verification_status === 'verified'
                          ? 'btn-gold-silk'
                          : org.verification_status === 'rejected'
                          ? 'bg-red-500/20 text-red-200 border border-red-400/40'
                          : 'bg-white/10 text-[#F7E3A8] border border-[#DDB24A]/40'
                      }`}
                    >
                      {org.verification_status.replace('_', ' ')}
                    </span>
                  </div>
                  <div className="text-xs text-[#B8C4E0]">
                    {org.contact_person} · {org.email} {org.contact_phone ? `· ${org.contact_phone}` : ''}
                  </div>
                  <div className="text-xs font-semibold text-[#F7E3A8] flex items-center gap-1">
                    <MapPin className="w-3.5 h-3.5 text-[#DDB24A] shrink-0" />
                    <span>
                      {org.primary_location || org.address || 'Location pending'}, {org.city}
                    </span>
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[#DDB24A]/15">
                  <AdminOrganizerDecision
                    organizerId={org.id}
                    currentStatus={org.verification_status}
                  />
                  <AdminOrganizerManagerModal organizer={org} />
                </div>
              </div>
            ))}
          </div>
        )}

        <div className="space-y-3">
          {events.map((event) => (
            <div
              key={event.id}
              className="p-5 rounded-2xl silk-glass-soft flex flex-col sm:flex-row sm:items-center justify-between gap-4"
            >
              <div className="flex items-start gap-4">
                {event.poster_url && (
                  <img
                    src={event.poster_url}
                    alt={event.title}
                    className="w-16 h-16 rounded-xl object-cover border border-[#DDB24A]/40 shrink-0"
                  />
                )}
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="font-extrabold text-sm text-[#FFFFFF]">{event.title}</h3>
                    <span
                      className={`px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold uppercase ${
                        event.review_status === 'approved'
                          ? 'btn-gold-silk'
                          : 'bg-white/10 text-[#F7E3A8] border border-[#DDB24A]/40'
                      }`}
                    >
                      {event.review_status}
                    </span>
                  </div>
                  <div className="text-xs text-[#B8C4E0] flex flex-wrap items-center gap-2">
                    <span>
                      {event.venue_name}, {event.city} · {event.booked_stalls || 0}/{event.total_stalls} booked
                    </span>
                    {event.venue_map_url && (
                      <a
                        href={event.venue_map_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-[#DDB24A] hover:text-[#F7E3A8] font-bold"
                      >
                        Map <ExternalLink className="w-3 h-3" />
                      </a>
                    )}
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <AdminEventEditModal event={event} />
                <AdminEventDecision eventId={event.id} currentStatus={event.review_status} />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
