// src/app/page.tsx
import Link from 'next/link';
import { getSession } from '@/lib/auth';
import { SplashScreen } from '@/components/SplashScreen';
import { TiltCard3D } from '@/components/landing/TiltCard3D';
import { ArrowUpRight, Store, Building2, Calendar } from 'lucide-react';

export const dynamic = 'force-dynamic';

const VENUE_FORMATS = [
  {
    title: 'Colleges',
    tag: 'Cultural Fests & Campus Crowds',
    image: '/images/event-college-fest.jpg',
  },
  {
    title: 'Apartments',
    tag: 'Gated Community Carnivals',
    image: '/images/event-apartment-mela.jpg',
  },
  {
    title: 'Tech Parks',
    tag: 'Corporate Weekday Pop-Ups',
    image: '/images/home-techpark-popup.jpg',
  },
  {
    title: 'Night Bazaars',
    tag: 'Weekend Fleas & City Expos',
    image: '/images/hero-chennai-market.jpg',
  },
];

export default async function HomePage() {
  const session = await getSession();

  const bookStallHref = session?.role === 'vendor' ? '/vendor' : '/vendor/login';
  const hostEventHref = session?.role === 'organizer' ? '/organizer' : '/organizer/login';

  return (
    <div className="bg-[#02040A] text-[#F8FAFC] overflow-x-clip pb-24">
      <SplashScreen />

      {/* 1. EDITORIAL SPLIT HERO */}
      <section className="relative min-h-[88vh] flex items-center pt-28 pb-16 px-4 sm:px-6 lg:px-8 overflow-hidden">
        <img
          src="/images/landing-silk-bg.jpg"
          alt=""
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 w-full h-full object-cover object-center opacity-75"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              'linear-gradient(110deg, rgba(2,4,10,0.92) 0%, rgba(7,20,61,0.58) 52%, rgba(2,4,10,0.88) 100%)',
          }}
        />

        <div className="relative z-10 max-w-7xl mx-auto w-full grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          {/* Left: Clear 3-second Value Proposition */}
          <div className="lg:col-span-6 space-y-6">
            <h1 className="text-4xl sm:text-6xl lg:text-[64px] font-black tracking-tight leading-[0.96] uppercase">
              <span className="block text-[#FFFFFF]">Pop-Up Stalls.</span>
              <span className="block text-gold-gradient mt-1">Live Crowds.</span>
            </h1>

            <p className="text-base sm:text-lg text-[#C8D3EE] max-w-md leading-relaxed">
              Book verified stalls at Chennai&apos;s top colleges, apartments, tech parks, and weekend bazaars.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <Link
                href={bookStallHref}
                className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-full btn-gold-silk font-black text-xs sm:text-sm transition-all"
              >
                <span>Book a Stall</span>
                <ArrowUpRight className="w-4 h-4" />
              </Link>

              <Link
                href="/events"
                className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-full silk-glass-soft hover:border-[#DDB24A] text-[#F7E3A8] font-bold text-xs sm:text-sm transition-colors"
              >
                <Calendar className="w-4 h-4 text-[#DDB24A]" />
                <span>Explore Events</span>
              </Link>

              <Link
                href={hostEventHref}
                className="inline-flex items-center justify-center gap-1.5 px-5 py-3.5 rounded-full text-xs sm:text-sm font-bold text-[#C8D3EE] hover:text-[#DDB24A] transition-colors"
              >
                <span>Host an Event</span>
                <ArrowUpRight className="w-4 h-4" />
              </Link>
            </div>
          </div>

          {/* Right: Editorial Two-Photo Collage */}
          <div className="lg:col-span-6 relative">
            <TiltCard3D intensity={5}>
              <div className="relative rounded-[28px] overflow-hidden border border-[#DDB24A]/50 shadow-[0_28px_70px_rgba(0,0,0,0.92)] aspect-[4/3] bg-[#040A1E]">
                <img
                  src="/images/home-hero-showcase.jpg"
                  alt="Curated Chennai evening pop-up market"
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#02040A]/70 via-transparent to-transparent" />
              </div>
            </TiltCard3D>

            {/* Floating Inset Stall Spotlight Photo */}
            <div className="hidden sm:block absolute -bottom-6 -left-6 w-48 lg:w-56 rounded-2xl overflow-hidden border-2 border-[#DDB24A] shadow-[0_22px_50px_rgba(0,0,0,0.95)] bg-[#040A1E]">
              <img
                src="/images/home-vendor-spotlight.jpg"
                alt="Independent vendor boutique stall"
                className="w-full h-32 object-cover"
              />
              <div className="px-3 py-2 bg-[#040919]/95 text-[11px] font-bold text-[#F7E3A8]">
                Direct Brand Showcase
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. FOUR VENUE FORMATS — VISUAL GALLERY */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-16 sm:pt-20 space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <h2 className="text-3xl sm:text-4xl font-black text-[#FFFFFF] tracking-tight uppercase">
            Where You{' '}
            <span className="text-gold-gradient">Pop Up.</span>
          </h2>
          <Link
            href="/events"
            className="inline-flex items-center gap-1.5 text-xs font-black text-[#DDB24A] hover:text-[#F7E3A8] transition-colors"
          >
            <span>See Live Events</span>
            <ArrowUpRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {VENUE_FORMATS.map((item) => (
            <TiltCard3D key={item.title} intensity={6}>
              <Link
                href="/events"
                className="group relative block h-80 rounded-[24px] overflow-hidden border border-[#DDB24A]/40 shadow-[0_20px_50px_rgba(0,0,0,0.85)] bg-[#040A1E]"
              >
                <img
                  src={item.image}
                  alt={item.title}
                  className="absolute inset-0 w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#02040A] via-[#07143D]/25 to-transparent" />
                <div className="absolute bottom-5 left-5 right-5 space-y-1">
                  <h3 className="text-xl font-black text-[#FFFFFF] uppercase tracking-tight">
                    {item.title}
                  </h3>
                  <p className="text-xs font-semibold text-[#F7E3A8]">{item.tag}</p>
                </div>
              </Link>
            </TiltCard3D>
          ))}
        </div>
      </section>

      {/* 3. HOW IT WORKS — VENDORS & ORGANIZERS SIDE BY SIDE */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-16 sm:pt-20">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-5">
            <div className="relative rounded-[28px] overflow-hidden border border-[#DDB24A]/45 shadow-[0_24px_60px_rgba(0,0,0,0.9)] aspect-[4/4.3] bg-[#040A1E]">
              <img
                src="/images/home-vendor-spotlight.jpg"
                alt="Vendor welcoming shoppers at a Chennai pop-up stall"
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#02040A]/80 via-transparent to-transparent" />
              <div className="absolute bottom-5 left-5 right-5">
                <p className="text-lg font-black text-[#FFFFFF] leading-snug">
                  One platform connecting <span className="text-gold-gradient">brands &amp; venues.</span>
                </p>
              </div>
            </div>
          </div>

          <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-6">
            <div className="silk-glass-card rounded-[28px] p-7 flex flex-col justify-between gap-6">
              <div className="space-y-4">
                <div className="w-11 h-11 rounded-2xl btn-gold-silk flex items-center justify-center">
                  <Store className="w-5 h-5" />
                </div>
                <h3 className="text-2xl font-black text-[#FFFFFF]">For Vendors</h3>
                <ul className="space-y-2.5 text-sm text-[#C8D3EE]">
                  <li>1. Complete your brand profile</li>
                  <li>2. Pick a live Chennai event</li>
                  <li>3. Book your stall &amp; receive your pass</li>
                </ul>
              </div>
              <Link
                href={bookStallHref}
                className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-full btn-gold-silk text-xs font-black transition-all"
              >
                <span>Start as Vendor</span>
                <ArrowUpRight className="w-4 h-4" />
              </Link>
            </div>

            <div className="silk-glass-card rounded-[28px] p-7 flex flex-col justify-between gap-6">
              <div className="space-y-4">
                <div className="w-11 h-11 rounded-2xl btn-gold-silk flex items-center justify-center">
                  <Building2 className="w-5 h-5" />
                </div>
                <h3 className="text-2xl font-black text-[#FFFFFF]">For Organizers</h3>
                <ul className="space-y-2.5 text-sm text-[#C8D3EE]">
                  <li>1. Add your venue &amp; map link</li>
                  <li>2. Post your upcoming event</li>
                  <li>3. Welcome verified stall brands</li>
                </ul>
              </div>
              <Link
                href={hostEventHref}
                className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-full silk-glass-soft hover:border-[#DDB24A] text-[#F7E3A8] text-xs font-black transition-colors"
              >
                <span>Host an Event</span>
                <ArrowUpRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 4. CLEAN CLOSING CTA */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-16 sm:pt-20">
        <div className="silk-glass-card rounded-[28px] p-8 sm:p-12 flex flex-col md:flex-row md:items-center justify-between gap-6 relative overflow-hidden">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-12 -top-12 w-60 h-60 rounded-full bg-[#DDB24A]/15 blur-3xl"
          />
          <div className="relative z-10 space-y-2">
            <h2 className="text-2xl sm:text-4xl font-black text-[#FFFFFF] uppercase tracking-tight">
              Ready to <span className="text-gold-gradient">Pop Up?</span>
            </h2>
            <p className="text-sm text-[#C8D3EE]">
              Explore upcoming Chennai events or lock your next stall today.
            </p>
          </div>

          <div className="relative z-10 flex flex-wrap items-center gap-3 shrink-0">
            <Link
              href="/events"
              className="inline-flex items-center gap-2 px-6 py-3.5 rounded-full btn-gold-silk text-xs sm:text-sm font-black transition-all"
            >
              <span>Browse Events</span>
              <ArrowUpRight className="w-4 h-4" />
            </Link>
            <Link
              href={bookStallHref}
              className="inline-flex items-center gap-2 px-6 py-3.5 rounded-full silk-glass-soft hover:border-[#DDB24A] text-[#F7E3A8] text-xs sm:text-sm font-bold transition-colors"
            >
              <span>Book a Stall</span>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
