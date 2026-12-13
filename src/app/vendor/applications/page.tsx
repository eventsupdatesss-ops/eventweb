// src/app/vendor/applications/page.tsx
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { getSession } from '@/lib/auth';
import { DataService } from '@/services/dataService';
import { formatPaiseToINR, formatDateOnly } from '@/lib/utils';
import { Store, Clock, ArrowRight, CheckCircle2 } from 'lucide-react';

export const dynamic = 'force-dynamic';

export default async function VendorApplicationsPage() {
  const session = await getSession();
  if (session?.role === 'vendor') {
    const reg = await DataService.getVendorRegistrationByContact(session.email, session.phone);
    if (!reg) {
      redirect('/vendor/onboarding');
    }
  }
  const vendorId = '22222222-2222-2222-2222-222222222222';
  const applications = await DataService.getVendorApplications(vendorId);
  const bookings = await DataService.getVendorBookings(vendorId);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div className="border-b border-[#DDB24A]/30 pb-5">
        <span className="text-xs font-mono font-bold uppercase tracking-wider text-[#DDB24A]">
          ✦ Application Management
        </span>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-[#FFFFFF] tracking-tight mt-1">
          My Stall{' '}
          <span className="text-gold-gradient">Applications</span>
        </h1>
        <p className="text-sm text-[#B8C4E0] mt-1">
          Track organizer reviews, decision feedback, and proceed to payment for approved stall spaces.
        </p>
      </div>

      {applications.length === 0 ? (
        <div className="text-center py-16 silk-glass-card rounded-3xl p-8 space-y-4">
          <Store className="w-12 h-12 text-[#DDB24A] mx-auto" />
          <h3 className="text-base font-bold text-[#FFFFFF]">No applications submitted yet.</h3>
          <p className="text-xs text-[#B8C4E0]">Browse open exhibitions and apply for stall categories with zero upfront fee.</p>
          <Link
            href="/events"
            className="inline-block px-6 py-2.5 btn-gold-silk font-black text-xs rounded-full"
          >
            Discover Exhibitions
          </Link>
        </div>
      ) : (
        <div className="space-y-5">
          {applications.map((app) => {
            const booking = bookings.find((b) => b.application_id === app.id);
            const isHoldActive =
              booking &&
              booking.status === 'pending_payment' &&
              new Date(booking.hold_expires_at) > new Date();

            return (
              <div
                key={app.id}
                className="silk-glass-card rounded-3xl p-6 sm:p-7 space-y-4"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#DDB24A]/25 pb-4">
                  <div>
                    <span className="text-[11px] font-mono font-bold uppercase tracking-wider text-[#DDB24A]">
                      Application #{app.id.slice(0, 8)} • Applied on {formatDateOnly(app.created_at)}
                    </span>
                    <h2 className="text-xl font-bold text-[#FFFFFF] mt-0.5">
                      {app.event?.title}
                    </h2>
                    <div className="text-xs text-[#B8C4E0]">
                      {app.event?.venue_name}, {app.event?.city}
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    <span
                      className={`px-3.5 py-1 rounded-full text-xs font-bold uppercase ${
                        app.status === 'approved'
                          ? 'bg-emerald-500/20 text-emerald-200 border border-emerald-400/40'
                          : app.status === 'pending'
                          ? 'bg-[#DDB24A]/20 text-[#F7E3A8] border border-[#DDB24A]/40'
                          : 'bg-red-500/20 text-red-200 border border-red-400/40'
                      }`}
                    >
                      {app.status === 'approved'
                        ? 'Approved by Organizer'
                        : app.status === 'pending'
                        ? 'Under Organizer Review'
                        : 'Application Declined'}
                    </span>
                  </div>
                </div>

                {/* Details Grid */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
                  <div className="p-3.5 silk-glass-soft rounded-xl">
                    <span className="text-[#B8C4E0] block mb-0.5">Stall Category</span>
                    <strong className="text-[#FFFFFF] text-sm">{app.stall_type?.name}</strong>
                  </div>

                  <div className="p-3.5 silk-glass-soft rounded-xl">
                    <span className="text-[#B8C4E0] block mb-0.5">Requested Quantity</span>
                    <strong className="text-[#FFFFFF] text-sm">{app.quantity} stall(s)</strong>
                  </div>

                  <div className="p-3.5 silk-glass-soft rounded-xl">
                    <span className="text-[#B8C4E0] block mb-0.5">Approved Total Rate</span>
                    <strong className="text-[#DDB24A] font-mono text-sm">
                      {formatPaiseToINR((app.stall_type?.price_paise || 0) * app.quantity)}
                    </strong>
                  </div>
                </div>

                {/* Organizer Review Feedback */}
                {app.decision_reason && (
                  <div className="p-3 silk-glass-soft rounded-xl text-xs text-[#C8D3EE]">
                    <strong className="block text-[#DDB24A] font-semibold mb-0.5">
                      Organizer Notes:
                    </strong>
                    {app.decision_reason}
                  </div>
                )}

                {/* Action CTA for Approved Bookings */}
                {app.status === 'approved' && booking && (
                  <div className="pt-3 flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-t border-[#DDB24A]/20">
                    <div className="flex items-center gap-2 text-xs text-[#B8C4E0]">
                      <Clock className="w-4 h-4 text-[#DDB24A]" />
                      {booking.status === 'confirmed' ? (
                        <span className="text-[#4ADE80] font-bold flex items-center gap-1">
                          <CheckCircle2 className="w-4 h-4" /> Paid &amp; Confirmed
                        </span>
                      ) : isHoldActive ? (
                        <span>
                          Active Hold Expires at:{' '}
                          <strong className="text-[#FFFFFF]">
                            {new Date(booking.hold_expires_at).toLocaleTimeString('en-IN', {
                              hour: '2-digit',
                              minute: '2-digit',
                            })}
                          </strong>
                        </span>
                      ) : (
                        <span className="text-red-300 font-medium">Hold Expired</span>
                      )}
                    </div>

                    {booking.status === 'confirmed' ? (
                      <Link
                        href="/vendor/bookings"
                        className="px-4 py-2 bg-emerald-500/20 hover:bg-emerald-500/30 border border-emerald-400/40 text-emerald-200 font-semibold text-xs rounded-full transition-colors"
                      >
                        View Confirmed Pass
                      </Link>
                    ) : (
                      <Link
                        href={`/vendor/bookings/${booking.id}/pay`}
                        className="px-5 py-2.5 btn-gold-silk font-black text-xs rounded-full transition-all flex items-center justify-center gap-1.5"
                      >
                        Complete Checkout (30m Hold)
                        <ArrowRight className="w-3.5 h-3.5" />
                      </Link>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
