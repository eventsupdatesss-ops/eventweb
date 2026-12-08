// src/components/Footer.tsx
import Link from 'next/link';
import { MapPin, Phone } from 'lucide-react';

export function Footer() {
  return (
    <footer className="bg-[#0B1F5B] text-[#D6DDF0] border-t-2 border-[#D6A63A]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14">
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-8 sm:gap-10">
          {/* Brand Info */}
          <div className="space-y-4 md:col-span-1">
            <Link
              href="/"
              className="inline-flex items-center px-3.5 py-2 rounded-2xl bg-[#FFFFFF] border-2 border-[#D6A63A]"
            >
              <img
                src="/brand/logo.png"
                alt="Event.updates unleashed"
                className="h-9 w-auto object-contain"
              />
            </Link>
            <p className="text-xs text-[#D6DDF0]/85 leading-relaxed">
              Event.updates organizes high-energy pop-ups, exhibitions, and brand showcases across colleges, residential apartments, malls, and lifestyle venues in Chennai.
            </p>
            <div className="inline-flex items-center gap-1.5 text-[11px] font-mono font-bold text-[#D6A63A]">
              <MapPin className="w-3.5 h-3.5" />
              <span>NOW LIVE IN CHENNAI</span>
            </div>
          </div>

          {/* For Vendors & Organizers */}
          <div>
            <h4 className="text-xs font-mono font-bold text-[#FFFFFF] uppercase tracking-widest mb-4">
              Portals &amp; Passes
            </h4>
            <ul className="space-y-2.5 text-xs">
              <li>
                <Link href="/login?role=vendor" className="hover:text-[#D6A63A] transition-colors">
                  Book a Stall (Vendor)
                </Link>
              </li>
              <li>
                <Link href="/login?role=organizer" className="hover:text-[#D6A63A] transition-colors">
                  Organizer Portal
                </Link>
              </li>
              <li>
                <Link href="/events" className="hover:text-[#D6A63A] transition-colors">
                  Upcoming Chennai Events
                </Link>
              </li>
              <li>
                <Link href="/vendor/bookings" className="hover:text-[#D6A63A] transition-colors">
                  My Stall Passes
                </Link>
              </li>
            </ul>
          </div>

          {/* Venues & Formats */}
          <div>
            <h4 className="text-xs font-mono font-bold text-[#FFFFFF] uppercase tracking-widest mb-4">
              Where We Host
            </h4>
            <ul className="space-y-2.5 text-xs">
              <li className="text-[#D6A63A] font-semibold">★ College Cultural Fests</li>
              <li>Apartment Community Carnivals</li>
              <li>Tech Park &amp; Corporate Pop-Ups</li>
              <li>Weekend Flea &amp; Lifestyle Markets</li>
            </ul>
          </div>

          {/* Contact & Connect */}
          <div>
            <h4 className="text-xs font-mono font-bold text-[#FFFFFF] uppercase tracking-widest mb-4">
              Contact &amp; Connect
            </h4>
            <ul className="space-y-3 text-xs">
              <li>
                <a
                  href="tel:+918610873714"
                  className="inline-flex items-center gap-2 text-[#D6A63A] hover:text-[#FFFFFF] font-bold transition-colors"
                >
                  <Phone className="w-3.5 h-3.5 shrink-0" />
                  <span>+91 86108 73714</span>
                </a>
              </li>
              <li>
                <a
                  href="tel:+919345877019"
                  className="inline-flex items-center gap-2 text-[#D6A63A] hover:text-[#FFFFFF] font-bold transition-colors"
                >
                  <Phone className="w-3.5 h-3.5 shrink-0" />
                  <span>+91 93458 77019</span>
                </a>
              </li>
              <li>
                <a
                  href="https://www.instagram.com/event.updates_"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 hover:text-[#D6A63A] transition-colors"
                >
                  <svg viewBox="0 0 24 24" className="w-3.5 h-3.5 fill-current shrink-0" aria-hidden="true">
                    <path d="M7.75 2h8.5A5.75 5.75 0 0 1 22 7.75v8.5A5.75 5.75 0 0 1 16.25 22h-8.5A5.75 5.75 0 0 1 2 16.25v-8.5A5.75 5.75 0 0 1 7.75 2Zm0 1.8A3.95 3.95 0 0 0 3.8 7.75v8.5a3.95 3.95 0 0 0 3.95 3.95h8.5a3.95 3.95 0 0 0 3.95-3.95v-8.5a3.95 3.95 0 0 0-3.95-3.95h-8.5Zm9.1 1.35a1.15 1.15 0 1 1 0 2.3 1.15 1.15 0 0 1 0-2.3ZM12 7a5 5 0 1 1 0 10 5 5 0 0 1 0-10Zm0 1.8a3.2 3.2 0 1 0 0 6.4 3.2 3.2 0 0 0 0-6.4Z" />
                  </svg>
                  <span>@event.updates_</span>
                </a>
              </li>
              <li>
                <a
                  href="https://chat.whatsapp.com/GMRmjW49D3IAJ8a50aqV8u"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 hover:text-[#25D366] transition-colors"
                >
                  <svg viewBox="0 0 24 24" className="w-3.5 h-3.5 fill-current shrink-0" aria-hidden="true">
                    <path d="M12.04 2a9.93 9.93 0 0 0-8.55 15.02L2.2 21.8l4.9-1.26A9.93 9.93 0 1 0 12.04 2Zm0 18.14a8.2 8.2 0 0 1-4.18-1.14l-.3-.18-2.9.75.77-2.82-.2-.3a8.2 8.2 0 1 1 6.81 3.7Zm4.5-6.15c-.25-.12-1.46-.72-1.69-.8-.22-.09-.39-.13-.55.12-.17.25-.63.8-.78.96-.14.17-.29.19-.54.06-.25-.12-1.04-.38-1.99-1.22-.74-.66-1.23-1.47-1.38-1.72-.14-.25-.02-.38.11-.5.11-.11.25-.29.37-.43.13-.15.17-.25.25-.42.08-.17.04-.31-.02-.44-.06-.12-.55-1.33-.76-1.82-.2-.48-.4-.41-.55-.42h-.47c-.16 0-.43.06-.65.31-.23.25-.86.84-.86 2.05 0 1.21.88 2.38 1 2.54.13.17 1.73 2.64 4.2 3.7.59.25 1.05.4 1.4.51.59.19 1.12.16 1.54.1.47-.07 1.46-.6 1.66-1.17.2-.57.2-1.06.14-1.17-.06-.1-.22-.16-.47-.29Z" />
                  </svg>
                  <span>WhatsApp Community</span>
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 pt-8 border-t border-[#222226] flex flex-col sm:flex-row items-center justify-between text-xs text-[#7A7A85]">
          <p>© 2026 Event.updates — Unleashed. Chennai, India.</p>
        </div>
      </div>
    </footer>
  );
}
