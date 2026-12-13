// src/app/events/[id]/page.tsx
import { notFound } from 'next/navigation';
import Link from 'next/link';
import { getSession } from '@/lib/auth';
import { DataService } from '@/services/dataService';
import { formatPaiseToINR, formatDateTime, getEventCoverImage } from '@/lib/utils';
import { ApplyStallModal } from '@/components/events/ApplyStallModal';
import {
  Calendar,
  MapPin,
  ShieldCheck,
  FileText,
  Building2,
  Store,
  CheckCircle2,
  ExternalLink,
  ArrowLeft,
} from 'lucide-react';

export const dynamic = 'force-dynamic';

export default async function EventDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const [session, event, stallTypes] = await Promise.all([
    getSession(),
    DataService.getEventById(id),
    DataService.getStallTypesForEvent(id),
  ]);

  if (!event) {
    notFound();
  }

  const isVendor = session?.role === 'vendor';
  const vendorReg = isVendor
    ? await DataService.getVendorRegistrationByContact(session.email, session.phone)
    : null;
  const available = Math.max(0, (event.total_stalls || 0) - (event.booked_stalls || 0));
  const posterSrc = event.poster_url || getEventCoverImage(event.event_category, event.id);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <Link
        href="/events"
        className="inline-flex items-center gap-1.5 text-xs font-bold text-[#B8C4E0] hover:text-[#DDB24A] transition-colors"
      >
        <ArrowLeft className="w-3.5 h-3.5" />
        Back to Events
      </Link>

      {/* Poster & Event Banner */}
      <div className="relative silk-glass-card rounded-3xl overflow-hidden grid grid-cols-1 lg:grid-cols-12">
        <div className="lg:col-span-5 relative min-h-[260px] sm:min-h-[340px]">
          <img
            src={posterSrc}
            alt={event.title}
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#040919]/70 via-transparent to-transparent lg:hidden" />
        </div>

        <div className="lg:col-span-7 p-6 sm:p-10 flex flex-col justify-between gap-6">
          <div className="space-y-4">
            <div className="flex flex-wrap items-center gap-2">
              <span className="px-3 py-1 rounded-full text-[11px] font-mono font-black uppercase btn-gold-silk">
                {event.event_category}
              </span>
              <span className="inline-flex items-center px-3 py-1 rounded-full text-[11px] font-mono font-bold bg-emerald-500/20 text-emerald-200 border border-emerald-400/40">
                <ShieldCheck className="w-3.5 h-3.5 mr-1" />
                {available}/{event.total_stalls} Stalls Open
              </span>
            </div>

            <h1 className="text-2xl sm:text-4xl font-black tracking-tight text-[#FFFFFF] leading-tight">
              {event.title}
            </h1>

            <div className="space-y-2 text-xs sm:text-sm text-[#C8D3EE]">
              <div className="flex items-center gap-2">
                <Calendar className="w-4 h-4 text-[#DDB24A] shrink-0" />
                <span className="text-[#FFFFFF] font-semibold">
                  {formatDateTime(event.starts_at)} – {formatDateTime(event.ends_at)}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <MapPin className="w-4 h-4 text-[#DDB24A] shrink-0" />
                <span className="text-[#FFFFFF] font-semibold">
                  {event.venue_name}, {event.address}, {event.city}, {event.state}
                </span>
              </div>
              {event.venue_map_url && (
                <a
                  href={event.venue_map_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-xs font-bold text-[#DDB24A] hover:text-[#F7E3A8] pt-1"
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                  <span>Open Venue in Google Maps</span>
                </a>
              )}
            </div>
          </div>

          <div className="pt-4 border-t border-[#DDB24A]/20 flex items-center gap-3 text-xs text-[#C8D3EE]">
            <Building2 className="w-4 h-4 text-[#DDB24A]" />
            <span>
              Organized by <strong className="text-[#FFFFFF]">{event.organizer_name}</strong>
            </span>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-6">
          <div className="silk-glass-card rounded-3xl p-6 sm:p-8 space-y-4">
            <h2 className="text-lg font-black text-[#FFFFFF] flex items-center gap-2">
              <FileText className="w-5 h-5 text-[#DDB24A]" />
              About This Event
            </h2>
            <p className="text-sm text-[#C8D3EE] leading-relaxed whitespace-pre-line">
              {event.description}
            </p>
          </div>

          {stallTypes.length > 0 && (
            <div className="silk-glass-card rounded-3xl p-6 sm:p-8 space-y-5">
              <h2 className="text-lg font-black text-[#FFFFFF]">
                Stall Categories
              </h2>
              <div className="space-y-3">
                {stallTypes.map((stall) => (
                  <div
                    key={stall.id}
                    className="p-4 rounded-2xl silk-glass-soft flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                  >
                    <div className="space-y-1">
                      <h3 className="font-black text-sm text-[#FFFFFF]">{stall.name}</h3>
                      {stall.description && (
                        <p className="text-xs text-[#B8C4E0]">{stall.description}</p>
                      )}
                      <div className="text-[11px] text-[#4ADE80] font-bold">
                        {stall.available_capacity ?? stall.total_capacity} / {stall.total_capacity} stalls available
                      </div>
                    </div>
                    <div className="text-base font-black text-[#DDB24A]">
                      {formatPaiseToINR(stall.price_paise)}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        <div>
          <div className="silk-glass-card rounded-3xl p-6 sm:p-7 space-y-5 sticky top-24">
            <div className="space-y-1 border-b border-[#DDB24A]/25 pb-3">
              <span className="text-[11px] font-mono font-bold text-[#4ADE80] uppercase tracking-wider flex items-center gap-1">
                <CheckCircle2 className="w-3.5 h-3.5" /> Bookings Open
              </span>
              <h3 className="text-lg font-black text-[#FFFFFF]">Book Your Stall</h3>
              <p className="text-xs text-[#C8D3EE]">
                Reserve a stall slot for this event directly from your vendor account.
              </p>
            </div>

            {isVendor && !vendorReg ? (
              <Link
                href="/vendor/onboarding"
                className="w-full py-3.5 px-5 btn-gold-silk font-black text-xs rounded-full flex items-center justify-center gap-2 transition-all"
              >
                <Store className="w-4 h-4" />
                <span>Complete Profile to Book Stall</span>
              </Link>
            ) : isVendor && available > 0 ? (
              <ApplyStallModal
                eventId={event.id}
                eventTitle={event.title}
                stallTypes={stallTypes}
                availableCount={available}
              />
            ) : available === 0 ? (
              <div className="w-full py-3 rounded-full bg-white/10 text-center text-xs font-bold text-[#B8C4E0]">
                All Stalls Booked
              </div>
            ) : (
              <Link
                href="/vendor/login"
                className="w-full py-3.5 px-5 btn-gold-silk font-black text-xs rounded-full flex items-center justify-center gap-2 transition-all"
              >
                <Store className="w-4 h-4" />
                <span>Vendor Login to Book Stall</span>
              </Link>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
