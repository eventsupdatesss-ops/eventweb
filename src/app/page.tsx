// src/app/page.tsx
import Link from 'next/link';
import { getSession } from '@/lib/auth';
import { SplashScreen } from '@/components/SplashScreen';
import { ArrowUpRight, Store, Building2, MapPin, Phone } from 'lucide-react';

export const dynamic = 'force-dynamic';

const STAGES = [
  {
    num: '01',
    title: 'Colleges',
    caption: 'Fest crowds & youth',
    image: '/images/event-college-fest.jpg',
  },
  {
    num: '02',
    title: 'Apartments',
    caption: 'Weekend family melas',
    image: '/images/event-apartment-mela.jpg',
  },
  {
    num: '03',
    title: 'Tech Parks',
    caption: 'Office pop-up spots',
    image: '/images/home-techpark-popup.jpg',
  },
  {
    num: '04',
    title: 'Night Bazaars',
    caption: 'City flea markets',
    image: '/images/hero-chennai-market.jpg',
  },
];

export default async function HomePage() {
  const session = await getSession();

  const bookStallHref = session?.role === 'vendor' ? '/vendor' : '/vendor/login';
  const hostEventHref = session?.role === 'organizer' ? '/organizer' : '/organizer/login';

  return (
    <div className="bg-[#02040A] text-[#F8FAFC] overflow-x-clip pb-28">
      <SplashScreen />

      {/* 1. SEAMLESS BLUE & GOLD EDITORIAL HERO */}
      <section className="relative min-h-[92vh] flex items-center bg-[#02040A] overflow-hidden pt-28 pb-16">
        {/* Right-Weighted Moody Blue & Gold Hero Photo Merging Into Obsidian Left */}
        <div aria-hidden="true" className="pointer-events-none absolute inset-0">
          <img
            src="/images/home-editorial-hero.jpg"
            alt="Chennai evening pop-up showcase"
            className="w-full h-full object-cover object-[72%_center] opacity-90"
          />
          {/* Horizontal Obsidian-to-Sapphire Dissolve */}
          <div
            className="absolute inset-0"
            style={{
              background:
                'linear-gradient(90deg, #02040A 0%, #02040A 32%, rgba(4,10,30,0.78) 54%, rgba(11,31,91,0.22) 78%, rgba(2,4,10,0.45) 100%)',
            }}
          />
          {/* Vertical Top & Bottom Seamless Vignette */}
          <div
            className="absolute inset-0"
            style={{
              background:
                'linear-gradient(180deg, rgba(2,4,10,0.75) 0%, transparent 22%, transparent 74%, #02040A 100%)',
            }}
          />
        </div>

        <div className="relative z-10 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8">
          <div className="max-w-xl space-y-6">
            <div className="text-[11px] font-mono font-bold uppercase tracking-[0.26em] text-[#DDB24A]">
              CHENNAI · POP-UP MARKETS &amp; STALL BOOKINGS
            </div>

            <h1 className="font-serif-display text-4xl sm:text-6xl lg:text-[68px] font-semibold tracking-tight leading-[1.03]">
              <span className="block text-[#FFFFFF]">Pop-Up Stalls.</span>
              <span className="block italic text-gold-gradient mt-1">Real Crowds.</span>
            </h1>

            <p className="text-sm sm:text-base text-[#C8D3EE]/95 max-w-md leading-relaxed font-normal">
              Step beyond online feeds and meet your shoppers face-to-face. From buzzing college fests and weekend apartment melas to corporate tech parks and night bazaars — book curated stalls and sell live across Chennai.
            </p>

            {/* Primary & Secondary Action Pills */}
            <div className="flex flex-wrap items-center gap-3.5 pt-2">
              <Link
                href={bookStallHref}
                className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-full btn-gold-silk font-black text-xs sm:text-sm transition-all"
              >
                <span>Book a Stall</span>
                <ArrowUpRight className="w-4 h-4" />
              </Link>

              <Link
                href="/events"
                className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-full bg-[#040A1E]/65 hover:bg-[#0B1F5B]/60 border border-[#DDB24A]/45 hover:border-[#DDB24A] text-[#F7E3A8] font-bold text-xs sm:text-sm backdrop-blur-md transition-all"
              >
                <span>Explore Events</span>
              </Link>
            </div>

            <p className="pt-2 text-[11px] font-mono font-semibold uppercase tracking-[0.2em] text-[#9FB0D8]/80">
              Colleges · Apartments · Tech Parks · Night Bazaars
            </p>
          </div>
        </div>
      </section>

      {/* 2. MERGING GRADIENT VENUE STAGES */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 sm:pt-14 pb-10 space-y-10">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div className="space-y-2">
            <span className="text-[11px] font-mono font-bold uppercase tracking-[0.2em] text-[#DDB24A]">
              Hotspots
            </span>
            <h2 className="text-3xl sm:text-5xl font-black text-[#FFFFFF] tracking-tight uppercase leading-[1.0]">
              Best Spots.{' '}
              <span className="text-gold-gradient">Big Crowds.</span>
            </h2>
          </div>

          <Link
            href="/events"
            className="inline-flex items-center gap-1.5 text-xs font-black text-[#DDB24A] hover:text-[#F7E3A8] transition-colors shrink-0"
          >
            <span>See All Events</span>
            <ArrowUpRight className="w-4 h-4" />
          </Link>
        </div>

        {/* Cross-Dissolved Panoramic Stage with Light-Gradient Golden Hairlines */}
        <div className="relative">
          {/* Top Light-Gradient Golden Line */}
          <div
            aria-hidden="true"
            className="h-px w-full bg-gradient-to-r from-transparent via-[#F7E3A8]/55 to-transparent shadow-[0_0_14px_rgba(221,178,74,0.35)]"
          />

          <div className="relative overflow-hidden grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 bg-[#02040A]">
            {STAGES.map((stage, idx) => (
              <Link
                key={stage.num}
                href="/events"
                className="group relative block h-[380px] sm:h-[430px]"
              >
                {/* Overlapped & Horizontally Feathered Image Layer for True Cross-Dissolve */}
                <div
                  className="pointer-events-none absolute inset-y-0 -inset-x-6 overflow-hidden"
                  style={{
                    WebkitMaskImage:
                      'linear-gradient(90deg, transparent 0%, black 18%, black 82%, transparent 100%)',
                    maskImage:
                      'linear-gradient(90deg, transparent 0%, black 18%, black 82%, transparent 100%)',
                  }}
                >
                  <img
                    src={stage.image}
                    alt={stage.title}
                    className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105 opacity-90"
                  />
                </div>

                {/* Seamless Top & Bottom Sapphire-to-Obsidian Melt */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0"
                  style={{
                    background:
                      'linear-gradient(180deg, #02040A 0%, rgba(2,4,10,0.22) 22%, rgba(11,31,91,0.28) 54%, rgba(4,9,25,0.92) 82%, #02040A 100%)',
                  }}
                />

                {/* Subtle Vertical Light-Gradient Golden Thread Between Scenes */}
                {idx < STAGES.length - 1 && (
                  <div
                    aria-hidden="true"
                    className="hidden lg:block pointer-events-none absolute top-8 bottom-8 right-0 z-10 w-px bg-gradient-to-b from-transparent via-[#DDB24A]/35 to-transparent"
                  />
                )}

                {/* Subtle Hover Gold Radiance */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500"
                  style={{
                    background:
                      'radial-gradient(circle at 50% 35%, rgba(221,178,74,0.24) 0%, transparent 62%)',
                  }}
                />

                <span className="relative z-10 inline-block pt-6 pl-6 text-[11px] font-mono font-black tracking-widest text-[#F7E3A8]">
                  {stage.num}
                </span>

                <div className="absolute z-10 bottom-7 left-6 right-6 space-y-1.5">
                  <h3 className="text-2xl font-black text-[#FFFFFF] uppercase tracking-tight">
                    {stage.title}
                  </h3>
                  <p className="text-xs font-medium text-[#C8D3EE]">{stage.caption}</p>
                  <div className="pt-1.5 inline-flex items-center gap-1 text-[11px] font-bold text-[#DDB24A] opacity-85 group-hover:opacity-100 transition-opacity">
                    <span>Book Stall</span>
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </div>
                </div>
              </Link>
            ))}
          </div>

          {/* Bottom Light-Gradient Golden Line */}
          <div
            aria-hidden="true"
            className="h-px w-full bg-gradient-to-r from-transparent via-[#DDB24A]/50 to-transparent shadow-[0_0_14px_rgba(221,178,74,0.3)]"
          />
        </div>
      </section>

      {/* 3. ASYMMETRIC BENTO IDEA SHOWCASE — NO STEPS */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-12 sm:pt-16 space-y-8">
        <div className="space-y-2 max-w-2xl">
          <span className="text-[11px] font-mono font-bold uppercase tracking-[0.2em] text-[#DDB24A]">
            The Idea
          </span>
          <h2 className="text-3xl sm:text-4xl font-black text-[#FFFFFF] tracking-tight uppercase">
            Where Brands{' '}
            <span className="text-gold-gradient">Meet Live Crowds.</span>
          </h2>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          {/* Left Tall Photo-Merged Feature Card (5 cols) */}
          <div className="lg:col-span-5 relative rounded-[32px] overflow-hidden border border-[#DDB24A]/40 bg-gradient-to-b from-[#0E2873]/75 via-[#050C24] to-[#02040A] flex flex-col justify-end min-h-[420px]">
            <img
              src="/images/home-hero-showcase.jpg"
              alt="Curated Chennai pop-up market stalls"
              className="absolute inset-0 w-full h-full object-cover opacity-85"
            />
            <div
              aria-hidden="true"
              className="absolute inset-0"
              style={{
                background:
                  'linear-gradient(180deg, rgba(2,4,10,0.18) 0%, rgba(11,31,91,0.45) 45%, rgba(4,9,25,0.96) 76%, #02040A 100%)',
              }}
            />

            <div className="relative z-10 p-7 sm:p-9 space-y-3">
              <span className="inline-block text-[11px] font-mono font-bold uppercase tracking-widest text-[#DDB24A]">
                Beyond Online Feeds
              </span>

              <h3 className="text-2xl sm:text-3xl font-black text-[#FFFFFF] leading-tight">
                Your Brand Deserves{' '}
                <span className="text-gold-gradient">A Real Crowd.</span>
              </h3>
            </div>
          </div>

          {/* Right Stacked Dual Cards + Common Contact CTA (7 cols) */}
          <div className="lg:col-span-7 flex flex-col gap-6">
            {/* Box 1: Vendors -> Book a Stall */}
            <div className="relative flex-1 rounded-[32px] p-7 sm:p-9 overflow-hidden bg-gradient-to-br from-[#0E2873]/85 via-[#050C24]/95 to-[#02040A] border border-[#DDB24A]/35 flex flex-col justify-between gap-6">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -top-20 -right-20 w-64 h-64 rounded-full bg-[#DDB24A]/18 blur-3xl"
              />

              <div className="relative z-10 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-mono font-bold uppercase tracking-widest text-[#DDB24A]">
                    For Indie Brands
                  </span>
                  <div className="w-10 h-10 rounded-2xl btn-gold-silk flex items-center justify-center">
                    <Store className="w-5 h-5" />
                  </div>
                </div>

                <h3 className="text-2xl sm:text-3xl font-black text-[#FFFFFF] tracking-tight">
                  Sell Face-To-Face. <span className="text-gold-gradient">Grow Faster.</span>
                </h3>

                <p className="text-sm text-[#C8D3EE] leading-relaxed max-w-xl">
                  Bring handmade goods, fashion, food, and boutique finds straight to shoppers at Chennai fests, apartments, and pop-ups.
                </p>
              </div>

              <div className="relative z-10">
                <Link
                  href={bookStallHref}
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-full btn-gold-silk text-xs font-black transition-all"
                >
                  <span>Book a Stall</span>
                  <ArrowUpRight className="w-4 h-4" />
                </Link>
              </div>
            </div>

            {/* Box 2: Organizers -> Host an Event */}
            <div className="relative flex-1 rounded-[32px] p-7 sm:p-9 overflow-hidden bg-gradient-to-tl from-[#0E2873]/80 via-[#040A1E]/95 to-[#02040A] border border-[#DDB24A]/35 flex flex-col justify-between gap-6">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -bottom-20 -right-20 w-64 h-64 rounded-full bg-[#1C47B8]/25 blur-3xl"
              />

              <div className="relative z-10 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-mono font-bold uppercase tracking-widest text-[#DDB24A]">
                    For Venues &amp; Organizers
                  </span>
                  <div className="w-10 h-10 rounded-2xl bg-[#0B1F5B] border border-[#DDB24A]/50 text-[#DDB24A] flex items-center justify-center">
                    <Building2 className="w-5 h-5" />
                  </div>
                </div>

                <h3 className="text-2xl sm:text-3xl font-black text-[#FFFFFF] tracking-tight">
                  Turn Spaces Into <span className="text-gold-gradient">Pop-Up Experiences.</span>
                </h3>

                <p className="text-sm text-[#C8D3EE] leading-relaxed max-w-xl">
                  Fill your campus fest, residential mela, or office courtyard with a handpicked mix of local stalls and creators.
                </p>
              </div>

              <div className="relative z-10">
                <Link
                  href={hostEventHref}
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#040A1E]/85 hover:bg-[#0B1F5B]/75 border border-[#DDB24A]/50 hover:border-[#DDB24A] text-[#F7E3A8] text-xs font-black transition-all"
                >
                  <span>Host an Event</span>
                  <ArrowUpRight className="w-4 h-4" />
                </Link>
              </div>
            </div>
          </div>
        </div>

        {/* Common Contact Button */}
        <div className="flex justify-center pt-2">
          <a
            href="https://wa.me/918610873714?text=Hi%20Event.updates%2C%20I%20would%20like%20to%20know%20more."
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 px-7 py-3.5 rounded-full bg-[#040A1E]/85 hover:bg-[#0B1F5B]/75 border border-[#DDB24A]/50 hover:border-[#DDB24A] text-[#F7E3A8] text-xs sm:text-sm font-black transition-all"
          >
            <Phone className="w-4 h-4 text-[#DDB24A]" />
            <span>Contact Us</span>
          </a>
        </div>
      </section>

      {/* 4. CLEAN SPLIT SHOWCASE CLOSING CARD */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-14 sm:pt-16">
        <div className="relative rounded-[32px] overflow-hidden border border-[#DDB24A]/45 bg-gradient-to-br from-[#0E2873]/80 via-[#050C24] to-[#02040A] shadow-[0_28px_70px_rgba(0,0,0,0.92)] grid grid-cols-1 lg:grid-cols-12 items-stretch">
          {/* Subtle Ambient Gold Aura */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-24 -left-24 w-72 h-72 rounded-full bg-[#DDB24A]/14 blur-3xl"
          />

          {/* Left Content */}
          <div className="lg:col-span-6 relative z-10 p-8 sm:p-12 lg:p-14 flex flex-col justify-center space-y-5">
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-black text-[#FFFFFF] uppercase tracking-tight leading-[1.02]">
              Ready To{' '}
              <span className="text-gold-gradient block sm:inline">Pop Up?</span>
            </h2>

            <p className="text-sm text-[#C8D3EE] max-w-md leading-relaxed">
              Pick a live event. Book your stall. Start selling.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <Link
                href="/events"
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-full btn-gold-silk text-xs sm:text-sm font-black transition-all"
              >
                <span>See Events</span>
                <ArrowUpRight className="w-4 h-4" />
              </Link>

              <Link
                href={bookStallHref}
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-full bg-[#040A1E]/75 hover:bg-[#0B1F5B]/75 border border-[#DDB24A]/45 hover:border-[#DDB24A] text-[#F7E3A8] text-xs sm:text-sm font-bold transition-all"
              >
                <MapPin className="w-4 h-4 text-[#DDB24A]" />
                <span>Book a Stall</span>
              </Link>
            </div>
          </div>

          {/* Right Clear Uncropped Spotlight Photo */}
          <div className="lg:col-span-6 relative min-h-[340px] sm:min-h-[420px] lg:min-h-[460px] overflow-hidden">
            <img
              src="/images/home-vendor-spotlight.jpg"
              alt="Vendor welcoming shoppers at an evening Chennai pop-up stall"
              className="w-full h-full object-cover object-top"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-gradient-to-t lg:bg-gradient-to-r from-[#050C24] via-[#050C24]/25 to-transparent"
            />
          </div>
        </div>
      </section>
    </div>
  );
}
