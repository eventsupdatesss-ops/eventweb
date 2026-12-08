// src/app/page.tsx
import Link from 'next/link';
import { getSession } from '@/lib/auth';
import { SplashScreen } from '@/components/SplashScreen';
import { TiltCard3D } from '@/components/landing/TiltCard3D';
import {
  ArrowUpRight,
  ArrowDown,
  GraduationCap,
  Building2,
  Briefcase,
  Sparkles,
} from 'lucide-react';

export const dynamic = 'force-dynamic';

export default async function HomePage() {
  const session = await getSession();

  const bookStallHref =
    session?.role === 'vendor' ? '/vendor' : '/login?role=vendor';

  const marqueeItems = [
    'INDEPENDENT MAKERS',
    'CHENNAI CROWDS',
    'DIRECT STALL BOOKINGS',
    'MADE TO BE DISCOVERED',
    'COLLEGE CULTURAL FESTS',
    'APARTMENT CARNIVALS',
  ];

  return (
    <div className="space-y-0 pb-24 overflow-x-clip bg-[#EEF1F9]">
      {/* Restored White-Grid Splash Screen */}
      <SplashScreen />

      {/* FULL-BLEED NIGHT MARKET HERO (Exact Reference Proportions) */}
      <section className="relative min-h-[calc(100vh-8.5rem)] min-h-[540px] flex items-center bg-[#0B1F5B] text-[#FFFFFF] overflow-hidden border-b-2 border-[#0B1F5B]">
        {/* Background Market Photography */}
        <img
          src="/images/hero-chennai-market.jpg"
          alt="Chennai Night Pop-Up Market"
          className="absolute inset-0 w-full h-full object-cover object-center"
        />

        {/* Seamless Atmospheric Left-to-Right Dark Scrim */}
        <div
          className="absolute inset-0"
          style={{
            background:
              'linear-gradient(90deg, rgba(11,31,91,0.94) 0%, rgba(11,31,91,0.82) 38%, rgba(11,31,91,0.35) 68%, rgba(11,31,91,0.18) 100%)',
          }}
        />

        <div className="relative z-10 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-10 sm:py-16">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-8 sm:gap-10">
            {/* Left Editorial Headline & CTAs */}
            <div className="max-w-xl space-y-4 sm:space-y-5">
              <div className="inline-flex items-center gap-2 text-[11px] font-mono font-bold uppercase tracking-widest text-[#D6A63A]">
                <span className="w-2.5 h-2.5 rounded-full bg-[#D6A63A] ring-4 ring-[#D6A63A]/25" />
                <span>CHENNAI, UNLEASHED</span>
              </div>

              <h1 className="text-4xl sm:text-6xl lg:text-[68px] font-black tracking-tight leading-[0.96] sm:leading-[0.94] uppercase">
                <span className="block text-[#FFFFFF]">MAKE A BIGGER</span>
                <span className="block text-[#D6A63A] mt-1">MARK.</span>
              </h1>

              <p className="text-sm sm:text-lg text-[#E5E5E0] max-w-md leading-relaxed font-normal">
                Curated markets. Direct stall bookings. A real crowd ready to discover your brand.
              </p>

              {/* Two Action Buttons matching reference */}
              <div className="flex flex-col sm:flex-row flex-wrap items-stretch sm:items-center gap-3 sm:gap-3.5 pt-1">
                <Link
                  href={bookStallHref}
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-lg bg-[#D6A63A] hover:bg-[#FFFFFF] text-[#0B1F5B] font-extrabold text-xs sm:text-sm transition-all shadow-ink-sm"
                >
                  <span>Book a stall</span>
                  <ArrowUpRight className="w-4 h-4" />
                </Link>

                <a
                  href="#formats"
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-lg bg-[#0B1F5B]/55 hover:bg-[#0B1F5B]/85 text-[#FFFFFF] border border-[#FFFFFF]/35 backdrop-blur-xs font-bold text-xs sm:text-sm transition-colors"
                >
                  <span>Explore event formats</span>
                  <ArrowDown className="w-4 h-4" />
                </a>
              </div>

              <div className="pt-2 sm:pt-4 text-[10px] font-mono font-bold uppercase tracking-[0.16em] sm:tracking-[0.18em] text-[#FFFFFF]/65">
                A BIGGER STAGE FOR INDEPENDENT BRANDS ACROSS CHENNAI.
              </div>
            </div>

            {/* Bottom-Right Tilted Acid-Lime Sticker Card */}
            <div className="self-start lg:self-end lg:mb-2">
              <div className="relative bg-[#D6A63A] text-[#0B1F5B] border-2 border-[#0B1F5B] shadow-ink p-4 sm:p-6 w-48 sm:w-56 rotate-2 hover:rotate-0 transition-transform">
                <Sparkles className="w-4 h-4 text-[#D6A63A] fill-[#D6A63A] absolute top-3.5 right-3.5" />
                <div className="text-xl sm:text-2xl font-black leading-[1.05] uppercase tracking-tight pr-4">
                  YOUR NEXT
                  <br />
                  SELL-OUT
                </div>
                <div className="mt-2.5 text-[10px] font-mono font-bold uppercase tracking-wider text-[#0B1F5B]/80">
                  STARTS HERE · CHENNAI
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* FULL-WIDTH ACID-LIME MARQUEE STRIP */}
      <div className="bg-[#D6A63A] text-[#0B1F5B] border-b-2 border-[#0B1F5B] py-3 overflow-hidden">
        <div className="animate-marquee items-center gap-8">
          {[...marqueeItems, ...marqueeItems].map((label, idx) => (
            <span
              key={idx}
              className="inline-flex items-center gap-3 text-xs font-mono font-black uppercase tracking-widest whitespace-nowrap"
            >
              <Sparkles className="w-3.5 h-3.5 text-[#D6A63A]" />
              <span>{label}</span>
            </span>
          ))}
        </div>
      </div>

      {/* FIND YOUR KIND OF CROWD — 4 STAGGERED EDITORIAL PHOTO CARDS */}
      <section
        id="formats"
        className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-12 sm:pt-16 pb-8 sm:pb-12 space-y-8 sm:space-y-12 scroll-mt-24"
      >
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 sm:gap-6">
          <h2 className="text-3xl sm:text-5xl font-black text-[#0B1F5B] tracking-tight leading-[0.98] uppercase max-w-md">
            FIND YOUR KIND OF CROWD.
          </h2>
          <p className="text-sm text-[#5C657E] max-w-sm leading-relaxed">
            From a campus full of new finds to a lively weekend bazaar, we bring the right brands together with the right people across Chennai.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 items-start">
          {[
            {
              num: '01',
              title: 'CAMPUS TAKEOVERS',
              subtitle: 'COLLEGES & CULTURAL FESTS',
              crowd: '4,000–15,000+ STUDENT AND YOUTH FOOTFALL',
              image: '/images/event-college-fest.jpg',
              imgClass: 'object-center',
              stagger: '',
            },
            {
              num: '02',
              title: 'COMMUNITY CARNIVALS',
              subtitle: 'APARTMENTS & GATED COMMUNITIES',
              crowd: '1,500–6,000+ FAMILIES AND REPEAT BUYERS',
              image: '/images/event-apartment-mela.jpg',
              imgClass: 'object-center',
              stagger: 'lg:mt-8',
            },
            {
              num: '03',
              title: 'WORKDAY POP-UPS',
              subtitle: 'CORPORATE PARKS & LIFESTYLE MALLS',
              crowd: '3,000–10,000+ PROFESSIONALS AND SHOPPERS',
              image: '/images/event-college-fest.jpg',
              imgClass: 'object-right brightness-95 saturate-110',
              stagger: '',
            },
            {
              num: '04',
              title: 'NIGHT BAZAARS',
              subtitle: 'WEEKEND FLEAS & OPEN-AIR MARKETS',
              crowd: '8,000–18,000+ WEEKEND SHOPPERS',
              image: '/images/hero-chennai-market.jpg',
              imgClass: 'object-right',
              stagger: 'lg:mt-8',
            },
          ].map((card) => (
            <div key={card.num} className={`space-y-3.5 ${card.stagger}`}>
              <TiltCard3D intensity={7}>
                <Link
                  href={bookStallHref}
                  className="group relative block h-80 sm:h-88 rounded-2xl overflow-hidden border-2 border-[#0B1F5B] shadow-ink bg-[#0B1F5B]"
                >
                  <img
                    src={card.image}
                    alt={card.title}
                    className={`absolute inset-0 w-full h-full object-cover transition-transform duration-500 group-hover:scale-105 ${card.imgClass}`}
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#0B1F5B]/85 via-[#0B1F5B]/20 to-transparent" />

                  <span className="absolute top-3.5 left-3.5 w-9 h-9 rounded-full bg-[#D6A63A] text-[#0B1F5B] border border-[#0B1F5B] font-mono text-xs font-black flex items-center justify-center shadow-ink-sm">
                    {card.num}
                  </span>

                  <div className="absolute bottom-4 left-4 right-4">
                    <h3 className="text-xl font-black text-[#FFFFFF] uppercase leading-[1.05] tracking-tight">
                      {card.title}
                    </h3>
                  </div>
                </Link>
              </TiltCard3D>
            </div>
          ))}
        </div>
      </section>

      {/* WHAT WE DO — 3D TILT CARDS */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-16 pb-10 space-y-10">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <span className="inline-flex items-center gap-1.5 text-xs font-mono font-bold uppercase tracking-widest text-[#0B1F5B] bg-[#D6A63A] px-3.5 py-1 rounded-full border-2 border-[#0B1F5B]">
              What Event.updates Does
            </span>
            <h2 className="text-3xl sm:text-4xl font-black text-[#0B1F5B] tracking-tight mt-3">
              We Create the Crowd. You Showcase Your Brand.
            </h2>
          </div>
          <p className="text-sm text-[#5C657E] max-w-md">
            From buzzing college cultural fests to weekend apartment carnivals in Chennai, we handle the venue, curation, and stall spaces.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-7">
          <TiltCard3D intensity={8}>
            <div className="h-full bg-[#FFFFFF] rounded-3xl border-2 border-[#0B1F5B] shadow-ink p-7 space-y-4">
              <div className="w-12 h-12 rounded-2xl bg-[#D6A63A] text-[#0B1F5B] border-2 border-[#0B1F5B] flex items-center justify-center">
                <GraduationCap className="w-6 h-6" />
              </div>
              <h3 className="text-xl font-black text-[#0B1F5B]">
                College &amp; University Pop-Ups
              </h3>
              <p className="text-xs sm:text-sm text-[#5C657E] leading-relaxed">
                We organize vibrant stall zones inside Chennai&apos;s top engineering, arts, and business colleges during cultural fests, sympo days, and campus carnivals.
              </p>
            </div>
          </TiltCard3D>

          <TiltCard3D intensity={8}>
            <div className="h-full bg-[#0B1F5B] text-[#FFFFFF] rounded-3xl border-2 border-[#0B1F5B] shadow-ink p-7 space-y-4">
              <div className="w-12 h-12 rounded-2xl bg-[#D6A63A] text-[#0B1F5B] border-2 border-[#FFFFFF] flex items-center justify-center">
                <Building2 className="w-6 h-6" />
              </div>
              <h3 className="text-xl font-black text-[#FFFFFF]">
                Residential Apartment Carnivals
              </h3>
              <p className="text-xs sm:text-sm text-[#B4B4BE] leading-relaxed">
                We host curated weekend markets inside large gated communities across OMR, Anna Nagar, Mogappair, and Velachery—connecting you directly with families.
              </p>
            </div>
          </TiltCard3D>

          <TiltCard3D intensity={8}>
            <div className="h-full bg-[#FFFFFF] rounded-3xl border-2 border-[#0B1F5B] shadow-ink p-7 space-y-4">
              <div className="w-12 h-12 rounded-2xl bg-[#D6A63A] text-[#0B1F5B] border-2 border-[#0B1F5B] flex items-center justify-center">
                <Briefcase className="w-6 h-6" />
              </div>
              <h3 className="text-xl font-black text-[#0B1F5B]">
                Malls, Tech Parks &amp; City Expos
              </h3>
              <p className="text-xs sm:text-sm text-[#5C657E] leading-relaxed">
                From IT corridor lunchtime pop-ups to Besant Nagar weekend fleas, book verified stalls with canopies, tables, and power ready on arrival.
              </p>
            </div>
          </TiltCard3D>
        </div>
      </section>

    </div>
  );
}
