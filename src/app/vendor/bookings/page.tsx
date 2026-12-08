// src/app/vendor/bookings/page.tsx
import Link from 'next/link';
import { getSession } from '@/lib/auth';
import { DataService } from '@/services/dataService';
import { formatPaiseToINR, formatDateTime } from '@/lib/utils';
import {
  CheckCircle2,
  MapPin,
  Calendar,
  RotateCcw,
  Store,
  Ticket,
  ShieldCheck,
} from 'lucide-react';

export const dynamic = 'force-dynamic';

export default async function VendorBookingsPage() {
  const session = await getSession();
  const vendorId = '22222222-2222-2222-2222-222222222222';
  const [passes, bookings] = await Promise.all([
    DataService.getVendorPasses(session?.email || null),
    DataService.getVendorBookings(vendorId),
  ]);

  const issuedPasses = passes.filter((p) => p.pass_status === 'issued');
  const confirmedBookings = bookings.filter((b) => b.status === 'confirmed');

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b-2 border-[#0B1F5B] pb-4">
        <div>
          <span className="text-xs font-mono font-bold uppercase tracking-wider text-[#D6A63A]">
            Digital Stall Passes
          </span>
          <h1 className="text-2xl sm:text-3xl font-black text-[#0B1F5B] tracking-tight mt-0.5">
            Confirmed Stall Bookings &amp; Passes
          </h1>
          <p className="text-sm text-[#5C657E]">
            Official exhibition credentials issued by Organizers and Event.updates Admin for on-site stall setup.
          </p>
        </div>

        <Link
          href="/vendor/refunds"
          className="inline-flex items-center text-xs font-bold text-[#0B1F5B] hover:text-[#D6A63A] transition-colors"
        >
          <RotateCcw className="w-3.5 h-3.5 mr-1" />
          Refund Request Center
        </Link>
      </div>

      {issuedPasses.length === 0 && confirmedBookings.length === 0 ? (
        <div className="text-center py-16 bg-[#FFFFFF] rounded-3xl border-2 border-[#0B1F5B] shadow-ink p-8 space-y-4">
          <Store className="w-12 h-12 text-[#0B1F5B] mx-auto" />
          <h3 className="text-base font-black text-[#0B1F5B]">No issued stall passes yet.</h3>
          <p className="text-xs text-[#5C657E] max-w-md mx-auto">
            Apply for a stall on any live Chennai event — once approved by the Organizer or Admin, your official Digital Stall Pass will appear here.
          </p>
          <Link
            href="/events"
            className="inline-block px-5 py-2.5 bg-[#0B1F5B] text-[#D6A63A] font-black text-xs rounded-xl"
          >
            Browse Events
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {issuedPasses.map((pass) => (
            <div
              key={pass.id}
              className="bg-[#FFFFFF] rounded-3xl border-2 border-[#0B1F5B] shadow-ink overflow-hidden flex flex-col justify-between"
            >
              <div className="bg-[#0B1F5B] text-[#FFFFFF] p-5 flex items-center justify-between border-b-2 border-[#D6A63A]">
                <div>
                  <span className="text-[10px] font-mono font-bold uppercase tracking-widest bg-[#D6A63A] px-2.5 py-0.5 rounded text-[#0B1F5B]">
                    Official Stall Pass
                  </span>
                  <div className="font-mono text-base font-black tracking-wider mt-1.5 text-[#FFFFFF]">
                    {pass.pass_code} {pass.stall_number ? `· ${pass.stall_number}` : ''}
                  </div>
                </div>
                <div className="w-9 h-9 rounded-xl bg-[#D6A63A] text-[#0B1F5B] flex items-center justify-center">
                  <Ticket className="w-5 h-5" />
                </div>
              </div>

              <div className="p-6 space-y-4">
                <div>
                  <h3 className="text-base font-black text-[#0B1F5B]">{pass.event_title}</h3>
                  <div className="flex items-center gap-1.5 text-xs text-[#5C657E] mt-1">
                    <MapPin className="w-3.5 h-3.5 text-[#D6A63A] shrink-0" />
                    <span>
                      {pass.venue_name}, {pass.city}
                    </span>
                  </div>
                  <div className="flex items-center gap-1.5 text-xs text-[#5C657E] mt-0.5">
                    <Calendar className="w-3.5 h-3.5 text-[#0B1F5B] shrink-0" />
                    <span>{formatDateTime(pass.starts_at)}</span>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3 p-3.5 bg-[#EEF1F9] rounded-xl text-xs border border-[#0B1F5B]">
                  <div>
                    <span className="text-[#5C657E] block text-[10px] uppercase font-bold">
                      Stall Tier
                    </span>
                    <strong className="text-[#0B1F5B]">{pass.stall_type_name}</strong>
                  </div>
                  <div>
                    <span className="text-[#5C657E] block text-[10px] uppercase font-bold">
                      Assigned Stall
                    </span>
                    <strong className="text-[#0B1F5B] font-mono">
                      {pass.stall_number || 'Assigned on site'} (×{pass.quantity})
                    </strong>
                  </div>
                </div>

                <div className="flex items-center justify-between text-xs pt-1">
                  <span className="inline-flex items-center gap-1 font-bold text-[#16A34A]">
                    <ShieldCheck className="w-4 h-4" />
                    Verified for Entry
                  </span>
                  <span className="font-mono font-black text-[#0B1F5B]">
                    {formatPaiseToINR(pass.amount_paise)}
                  </span>
                </div>
              </div>
            </div>
          ))}

          {confirmedBookings.map((booking) => (
            <div
              key={booking.id}
              className="bg-[#FFFFFF] rounded-3xl border-2 border-[#0B1F5B] shadow-ink overflow-hidden flex flex-col justify-between"
            >
              <div className="bg-[#0B1F5B] text-[#FFFFFF] p-5 flex items-center justify-between border-b-2 border-[#D6A63A]">
                <div>
                  <span className="text-[10px] font-mono font-bold uppercase tracking-widest bg-[#D6A63A] px-2.5 py-0.5 rounded text-[#0B1F5B]">
                    Verified Digital Stall Pass
                  </span>
                  <div className="font-mono text-sm font-black tracking-wider mt-1.5 text-[#FFFFFF]">
                    PASS #{booking.id.slice(0, 12).toUpperCase()}
                  </div>
                </div>
                <div className="w-9 h-9 rounded-xl bg-[#16A34A] flex items-center justify-center">
                  <CheckCircle2 className="w-5 h-5 text-[#FFFFFF]" />
                </div>
              </div>

              <div className="p-6 space-y-4">
                <div>
                  <h3 className="text-base font-black text-[#0B1F5B]">{booking.event?.title}</h3>
                  <div className="flex items-center gap-1.5 text-xs text-[#5C657E] mt-1">
                    <MapPin className="w-3.5 h-3.5 text-[#D6A63A] shrink-0" />
                    <span>
                      {booking.event?.venue_name}, {booking.event?.city}
                    </span>
                  </div>
                  <div className="flex items-center gap-1.5 text-xs text-[#5C657E] mt-0.5">
                    <Calendar className="w-3.5 h-3.5 text-[#0B1F5B] shrink-0" />
                    <span>{formatDateTime(booking.event?.starts_at || '')}</span>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3 p-3.5 bg-[#EEF1F9] rounded-xl text-xs border border-[#0B1F5B]">
                  <div>
                    <span className="text-[#5C657E] block text-[10px] uppercase font-bold">
                      Stall Type
                    </span>
                    <strong className="text-[#0B1F5B]">{booking.stall_type?.name}</strong>
                  </div>
                  <div>
                    <span className="text-[#5C657E] block text-[10px] uppercase font-bold">
                      Amount
                    </span>
                    <strong className="text-[#0B1F5B]">
                      {formatPaiseToINR(booking.total_amount_paise)}
                    </strong>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
