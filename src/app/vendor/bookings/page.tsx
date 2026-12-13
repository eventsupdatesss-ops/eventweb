// src/app/vendor/bookings/page.tsx
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { getSession } from '@/lib/auth';
import { DataService } from '@/services/dataService';
import { formatPaiseToINR, formatDateTime } from '@/lib/utils';
import {
  CheckCircle2,
  MapPin,
  Calendar,
  Store,
  Ticket,
  ShieldCheck,
  ExternalLink,
} from 'lucide-react';

export const dynamic = 'force-dynamic';

export default async function VendorBookingsPage() {
  const session = await getSession();
  if (session?.role === 'vendor') {
    const reg = await DataService.getVendorRegistrationByContact(session.email, session.phone);
    if (!reg) {
      redirect('/vendor/onboarding');
    }
  }
  const vendorId = '22222222-2222-2222-2222-222222222222';
  const [passes, bookings] = await Promise.all([
    DataService.getVendorPasses(session?.email || null),
    DataService.getVendorBookings(vendorId),
  ]);

  const issuedPasses = passes.filter((p) => p.pass_status === 'issued');
  const confirmedBookings = bookings.filter((b) => b.status === 'confirmed');

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#DDB24A]/30 pb-5">
        <div>
          <span className="text-xs font-mono font-bold uppercase tracking-wider text-[#DDB24A]">
            ✦ Digital Stall Passes
          </span>
          <h1 className="text-2xl sm:text-3xl font-black text-[#FFFFFF] tracking-tight mt-1">
            Confirmed Stall{' '}
            <span className="text-gold-gradient">Bookings &amp; Passes</span>
          </h1>
          <p className="text-sm text-[#B8C4E0] mt-1">
            Official exhibition credentials issued by Organizers and Event.updates Admin for on-site stall setup.
          </p>
        </div>
      </div>

      {issuedPasses.length === 0 && confirmedBookings.length === 0 ? (
        <div className="text-center py-16 silk-glass-card rounded-3xl p-8 space-y-4">
          <Store className="w-12 h-12 text-[#DDB24A] mx-auto" />
          <h3 className="text-base font-black text-[#FFFFFF]">No issued stall passes yet.</h3>
          <p className="text-xs text-[#B8C4E0] max-w-md mx-auto">
            Apply for a stall on any live Chennai event — once approved by the Organizer or Admin, your official Digital Stall Pass will appear here.
          </p>
          <Link
            href="/events"
            className="inline-block px-6 py-2.5 btn-gold-silk font-black text-xs rounded-full"
          >
            Browse Events
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {issuedPasses.map((pass) => (
            <div
              key={pass.id}
              className="silk-glass-card rounded-3xl overflow-hidden flex flex-col justify-between"
            >
              <div className="bg-gradient-to-r from-[#0B1F5B] to-[#07143D] text-[#FFFFFF] p-5 flex items-center justify-between border-b border-[#DDB24A]/35">
                <div>
                  <span className="text-[10px] font-mono font-bold uppercase tracking-widest btn-gold-silk px-2.5 py-0.5 rounded-full">
                    Official Stall Pass
                  </span>
                  <div className="font-mono text-base font-black tracking-wider mt-2 text-[#FFFFFF]">
                    {pass.pass_code} {pass.stall_number ? `· ${pass.stall_number}` : ''}
                  </div>
                </div>
                <div className="w-10 h-10 rounded-xl btn-gold-silk flex items-center justify-center">
                  <Ticket className="w-5 h-5" />
                </div>
              </div>

              <div className="p-6 space-y-4">
                <div>
                  <h3 className="text-base font-black text-[#FFFFFF]">{pass.event_title}</h3>
                  <div className="flex items-center gap-1.5 text-xs text-[#C8D3EE] mt-1">
                    <MapPin className="w-3.5 h-3.5 text-[#DDB24A] shrink-0" />
                    <span>
                      {pass.venue_name}, {pass.city}
                    </span>
                  </div>
                  <div className="flex items-center gap-1.5 text-xs text-[#C8D3EE] mt-0.5">
                    <Calendar className="w-3.5 h-3.5 text-[#DDB24A] shrink-0" />
                    <span>{formatDateTime(pass.starts_at)}</span>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3 p-3.5 silk-glass-soft rounded-xl text-xs">
                  <div>
                    <span className="text-[#B8C4E0] block text-[10px] uppercase font-bold">
                      Stall Tier
                    </span>
                    <strong className="text-[#FFFFFF]">{pass.stall_type_name}</strong>
                  </div>
                  <div>
                    <span className="text-[#B8C4E0] block text-[10px] uppercase font-bold">
                      Assigned Stall
                    </span>
                    <strong className="text-[#DDB24A] font-mono">
                      {pass.stall_number || 'Assigned on site'} (×{pass.quantity})
                    </strong>
                  </div>
                </div>

                <div className="flex items-center justify-between text-xs pt-1">
                  <span className="inline-flex items-center gap-1 font-bold text-[#4ADE80]">
                    <ShieldCheck className="w-4 h-4" />
                    Verified for Entry
                  </span>
                  <div className="flex items-center gap-3">
                    {pass.venue_map_url && (
                      <a
                        href={pass.venue_map_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 px-3 py-1 rounded-full btn-gold-silk text-[11px] font-black"
                      >
                        <ExternalLink className="w-3 h-3" />
                        <span>Venue Map</span>
                      </a>
                    )}
                    <span className="font-mono font-black text-[#DDB24A]">
                      {formatPaiseToINR(pass.amount_paise)}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          ))}

          {confirmedBookings.map((booking) => (
            <div
              key={booking.id}
              className="silk-glass-card rounded-3xl overflow-hidden flex flex-col justify-between"
            >
              <div className="bg-gradient-to-r from-[#0B1F5B] to-[#07143D] text-[#FFFFFF] p-5 flex items-center justify-between border-b border-[#DDB24A]/35">
                <div>
                  <span className="text-[10px] font-mono font-bold uppercase tracking-widest btn-gold-silk px-2.5 py-0.5 rounded-full">
                    Verified Digital Stall Pass
                  </span>
                  <div className="font-mono text-sm font-black tracking-wider mt-2 text-[#FFFFFF]">
                    PASS #{booking.id.slice(0, 12).toUpperCase()}
                  </div>
                </div>
                <div className="w-9 h-9 rounded-xl bg-[#16A34A] flex items-center justify-center">
                  <CheckCircle2 className="w-5 h-5 text-[#FFFFFF]" />
                </div>
              </div>

              <div className="p-6 space-y-4">
                <div>
                  <h3 className="text-base font-black text-[#FFFFFF]">{booking.event?.title}</h3>
                  <div className="flex items-center gap-1.5 text-xs text-[#C8D3EE] mt-1">
                    <MapPin className="w-3.5 h-3.5 text-[#DDB24A] shrink-0" />
                    <span>
                      {booking.event?.venue_name}, {booking.event?.city}
                    </span>
                  </div>
                  <div className="flex items-center gap-1.5 text-xs text-[#C8D3EE] mt-0.5">
                    <Calendar className="w-3.5 h-3.5 text-[#DDB24A] shrink-0" />
                    <span>{formatDateTime(booking.event?.starts_at || '')}</span>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3 p-3.5 silk-glass-soft rounded-xl text-xs">
                  <div>
                    <span className="text-[#B8C4E0] block text-[10px] uppercase font-bold">
                      Stall Type
                    </span>
                    <strong className="text-[#FFFFFF]">{booking.stall_type?.name}</strong>
                  </div>
                  <div>
                    <span className="text-[#B8C4E0] block text-[10px] uppercase font-bold">
                      Amount
                    </span>
                    <strong className="text-[#DDB24A] font-mono">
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
