// src/app/events/page.tsx
import Link from 'next/link';
import { getSession } from '@/lib/auth';
import { DataService } from '@/services/dataService';
import { formatPaiseToINR, formatDateOnly, getEventCoverImage } from '@/lib/utils';
import { ApplyStallModal } from '@/components/events/ApplyStallModal';
import { ArrowUpRight, ArrowLeft, Calendar, MapPin, Store, ExternalLink } from 'lucide-react';

export const dynamic = 'force-dynamic';

export default async function EventsPage() {
  const [session, events] = await Promise.all([
    getSession(),
    DataService.getPublicEvents(),
  ]);

  const isVendor = session?.role === 'vendor';
  const vendorReg = isVendor
    ? await DataService.getVendorRegistrationByContact(session.email, session.phone)
    : null;
  const bookStallHref = isVendor ? (vendorReg ? '/vendor' : '/vendor/onboarding') : '/vendor/login';

  return (
    <div className="relative min-h-screen w-full overflow-hidden bg-[#02040A] px-4 sm:px-6 lg:px-8 pt-28 pb-16">
      {/* Generated Geometric Black, Royal Blue & Gold Background */}
      <img
        src="/images/events-silk-bg.jpg"
        alt=""
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 h-full w-full object-cover object-center opacity-95"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#02040A]/55 via-[#02040A]/25 to-[#02040A]/80"
      />

      {events.length === 0 ? (
        <div className="relative z-10 min-h-[70vh] flex items-center justify-center">
          <div className="max-w-xl w-full bg-gradient-to-br from-[#0B1F5B]/82 via-[#040919]/92 to-[#02040A]/96 backdrop-blur-2xl rounded-[28px] border border-[#DDB24A]/45 shadow-[0_24px_65px_rgba(0,0,0,0.92),0_0_32px_rgba(11,31,91,0.45)] p-8 sm:p-11 text-center space-y-6">
            <div className="space-y-3">
              <h1 className="text-3xl sm:text-5xl font-black text-[#FFFFFF] tracking-tight uppercase leading-[1.04]">
                Upcoming Events
                <span className="block text-gold-gradient mt-1">Dropping Soon.</span>
              </h1>
              <p className="text-sm sm:text-base text-[#C8D3EE] max-w-md mx-auto leading-relaxed">
                Chennai&apos;s next big pop-ups are loading. Lock your spot early.
              </p>
            </div>

            <div className="pt-2 grid grid-cols-1 sm:grid-cols-2 gap-3 max-w-md mx-auto">
              <Link
                href={bookStallHref}
                className="inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-full btn-gold-silk font-black text-xs sm:text-sm transition-all"
              >
                <span>Book a Stall</span>
                <ArrowUpRight className="w-4 h-4" />
              </Link>

              <Link
                href="/"
                className="inline-flex items-center justify-center gap-1.5 px-5 py-3.5 rounded-full silk-glass-soft hover:border-[#DDB24A] text-[#F7E3A8] font-bold text-xs sm:text-sm transition-colors"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>Back Home</span>
              </Link>
            </div>
          </div>
        </div>
      ) : (
        <div className="relative z-10 max-w-7xl mx-auto space-y-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <h1 className="text-3xl sm:text-5xl font-black text-[#FFFFFF] tracking-tight uppercase">
                Live <span className="text-gold-gradient">Events</span>
              </h1>
              <p className="text-sm text-[#C8D3EE] mt-1">
                Pick an event and click to view poster details or book your stall.
              </p>
            </div>
            {!isVendor && (
              <Link
                href="/vendor/login"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full btn-gold-silk text-xs font-black shrink-0"
              >
                <span>Vendor Login to Book</span>
                <ArrowUpRight className="w-4 h-4" />
              </Link>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {events.map((ev) => {
              const available = Math.max(0, (ev.total_stalls || 0) - (ev.booked_stalls || 0));
              const stalls = ev.stall_types || [];
              const posterSrc = ev.poster_url || getEventCoverImage(ev.event_category, ev.id);

              return (
                <div
                  key={ev.id}
                  className="bg-gradient-to-br from-[#0B1F5B]/82 via-[#040919]/92 to-[#02040A]/96 backdrop-blur-2xl border border-[#DDB24A]/45 shadow-[0_24px_65px_rgba(0,0,0,0.92)] rounded-[28px] overflow-hidden flex flex-col justify-between"
                >
                  <div>
                    <Link href={`/events/${ev.id}`} className="block relative h-52 w-full overflow-hidden group">
                      <img
                        src={posterSrc}
                        alt={ev.title}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-[#040919] via-transparent to-transparent" />
                      <div className="absolute top-3 left-3 right-3 flex items-center justify-between gap-2">
                        <span className="px-3 py-1 rounded-full btn-gold-silk text-[10px] font-mono font-black uppercase">
                          {ev.event_category}
                        </span>
                        <span className="px-2.5 py-1 rounded-full bg-[#040A1E]/85 border border-[#DDB24A]/40 text-[11px] font-mono font-bold text-[#4ADE80]">
                          {available}/{ev.total_stalls} open
                        </span>
                      </div>
                    </Link>

                    <div className="p-6 pb-4 space-y-3">
                      <Link href={`/events/${ev.id}`} className="block hover:text-[#DDB24A] transition-colors">
                        <h2 className="text-xl font-black text-[#FFFFFF] leading-snug">
                          {ev.title}
                        </h2>
                      </Link>

                      <div className="space-y-1.5 text-xs text-[#C8D3EE]">
                        <div className="flex items-center gap-1.5">
                          <MapPin className="w-3.5 h-3.5 text-[#DDB24A] shrink-0" />
                          <span>
                            {ev.venue_name}, {ev.city}
                          </span>
                        </div>
                        <div className="flex items-center gap-1.5">
                          <Calendar className="w-3.5 h-3.5 text-[#DDB24A] shrink-0" />
                          <span>{formatDateOnly(ev.starts_at)}</span>
                        </div>
                      </div>

                      {ev.venue_map_url && (
                        <a
                          href={ev.venue_map_url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 text-xs font-bold text-[#DDB24A] hover:text-[#F7E3A8] transition-colors"
                        >
                          <ExternalLink className="w-3.5 h-3.5" />
                          <span>View Venue Map</span>
                        </a>
                      )}

                      {stalls.length > 0 && (
                        <div className="flex flex-wrap gap-2 pt-1">
                          {stalls.map((st) => (
                            <span
                              key={st.id}
                              className="px-2.5 py-1 rounded-lg silk-glass-soft text-[11px] font-bold text-[#F7E3A8]"
                            >
                              {st.name} · {formatPaiseToINR(st.price_paise)}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="px-6 pb-6 space-y-2.5 pt-3 border-t border-[#DDB24A]/20">
                    {isVendor && !vendorReg ? (
                      <Link
                        href="/vendor/onboarding"
                        className="w-full py-3.5 px-5 rounded-full btn-gold-silk font-black text-xs flex items-center justify-center gap-2 transition-all"
                      >
                        <Store className="w-4 h-4" />
                        <span>Complete Profile to Book</span>
                      </Link>
                    ) : isVendor && available > 0 ? (
                      <ApplyStallModal
                        eventId={ev.id}
                        eventTitle={ev.title}
                        stallTypes={stalls}
                        availableCount={available}
                      />
                    ) : available === 0 ? (
                      <div className="w-full py-3 rounded-full bg-white/10 text-center text-xs font-bold text-[#B8C4E0]">
                        Stalls Full
                      </div>
                    ) : (
                      <Link
                        href="/vendor/login"
                        className="w-full py-3.5 px-5 rounded-full btn-gold-silk font-black text-xs flex items-center justify-center gap-2 transition-all"
                      >
                        <Store className="w-4 h-4" />
                        <span>Book Stall</span>
                      </Link>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
