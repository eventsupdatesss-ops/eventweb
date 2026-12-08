// src/components/landing/ChennaiVenuesInteractive3D.tsx
'use client';

import Link from 'next/link';
import { useState } from 'react';
import { TiltCard3D } from './TiltCard3D';
import {
  GraduationCap,
  Building2,
  Briefcase,
  Sparkles,
  Users,
  MapPin,
  ArrowRight,
  CheckCircle2,
} from 'lucide-react';

interface VenueFormat {
  id: string;
  label: string;
  tag: string;
  title: string;
  description: string;
  footfall: string;
  areas: string;
  highlights: string[];
  icon: 'college' | 'apartment' | 'corporate' | 'flea';
}

const CHENNAI_FORMATS: VenueFormat[] = [
  {
    id: 'colleges',
    label: 'Colleges & Fests',
    tag: 'CAMPUS POP-UPS',
    title: 'College Cultural Fests & Campus Bazaars',
    description:
      'Set up right inside Chennai’s top engineering, arts, and design campuses during cultural fests, hackathons, and annual carnivals.',
    footfall: '4,000 – 15,000+ Students & Youth',
    areas: 'Guindy · Taramani · Tambaram · OMR · Anna Nagar',
    highlights: [
      'High-impulse buying crowd for fashion, thrift, jewelry & snacks',
      'Curated food courts, merch zones & interactive brand booths',
      'Full stall canopy, table, lighting & power setup included',
    ],
    icon: 'college',
  },
  {
    id: 'apartments',
    label: 'Apartments & Communities',
    tag: 'COMMUNITY CARNIVALS',
    title: 'Residential Apartment & Gated Community Melas',
    description:
      'We partner with large gated townships across Chennai to organize buzzing weekend markets right at residents’ doorsteps.',
    footfall: '1,500 – 6,000+ Families & Residents',
    areas: 'Sholinganallur · Velachery · Mogappair · Porur · ECR',
    highlights: [
      'Strong repeat buyers for home decor, gourmet food & kidswear',
      'Direct community promotion via resident associations',
      'Zero weather risk with shaded courtyard & clubhouse venues',
    ],
    icon: 'apartment',
  },
  {
    id: 'corporate',
    label: 'Tech Parks & Malls',
    tag: 'WEEKDAY & WEEKEND',
    title: 'IT Parks, Workspaces & Lifestyle Malls',
    description:
      'Capture working professionals during payday pop-ups, festive showcases, and atrium exhibitions across Chennai’s commercial hubs.',
    footfall: '3,000 – 10,000+ Professionals & Shoppers',
    areas: 'Tidel Park · Perungudi · Nungambakkam · Express Avenue Corridor',
    highlights: [
      'High average order value for artisanal crafts & wellness brands',
      'Prime lobby & courtyard footfall during lunch and evening hours',
      'Turnkey stall setup and clean brand presentation standards',
    ],
    icon: 'corporate',
  },
  {
    id: 'flea',
    label: 'Weekend Fleas',
    tag: 'CITYWIDE EXPOS',
    title: 'Curated Citywide Flea Markets & Night Bazaars',
    description:
      'Event.updates’ signature open-air festivals blending live music, indie makers, street gourmet pop-ups, and creator booths.',
    footfall: '8,000 – 18,000+ Chennai Shoppers',
    areas: 'Besant Nagar · Adyar · Mylapore · ECR Beachfront',
    highlights: [
      'Citywide social buzz & curated multi-brand exhibition layout',
      'Dedicated categories so similar stalls never overcrowd each other',
      'Fast digital onboarding & confirmed stall pass generation',
    ],
    icon: 'flea',
  },
];

export function ChennaiVenuesInteractive3D({
  bookStallHref,
}: {
  bookStallHref: string;
}) {
  const [selectedId, setSelectedId] = useState<string>(CHENNAI_FORMATS[0].id);
  const active =
    CHENNAI_FORMATS.find((f) => f.id === selectedId) || CHENNAI_FORMATS[0];

  function renderIcon(icon: VenueFormat['icon'], className = 'w-5 h-5') {
    if (icon === 'college') return <GraduationCap className={className} />;
    if (icon === 'apartment') return <Building2 className={className} />;
    if (icon === 'corporate') return <Briefcase className={className} />;
    return <Sparkles className={className} />;
  }

  return (
    <div className="space-y-8">
      {/* Interactive Selector Tabs */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {CHENNAI_FORMATS.map((fmt) => {
          const isActive = fmt.id === active.id;
          return (
            <button
              key={fmt.id}
              type="button"
              onClick={() => setSelectedId(fmt.id)}
              className={`p-4 rounded-2xl border-2 border-[#0B1F5B] text-left transition-all cursor-pointer flex items-center gap-3 ${
                isActive
                  ? 'bg-[#D6A63A] text-[#0B1F5B] shadow-ink -translate-y-0.5'
                  : 'bg-[#FFFFFF] text-[#0B1F5B] hover:bg-[#EEF1F9]'
              }`}
            >
              <div
                className={`w-10 h-10 rounded-xl border border-[#0B1F5B] flex items-center justify-center shrink-0 ${
                  isActive ? 'bg-[#0B1F5B] text-[#D6A63A]' : 'bg-[#EEF1F9] text-[#0B1F5B]'
                }`}
              >
                {renderIcon(fmt.icon)}
              </div>
              <div className="min-w-0">
                <div className="text-[10px] font-mono font-bold uppercase opacity-70 truncate">
                  {fmt.tag}
                </div>
                <div className="text-xs sm:text-sm font-black truncate">{fmt.label}</div>
              </div>
            </button>
          );
        })}
      </div>

      {/* Interactive 3D Stage Card */}
      <TiltCard3D intensity={6} className="w-full">
        <div className="bg-[#0B1F5B] text-[#FFFFFF] rounded-3xl border-2 border-[#0B1F5B] shadow-ink-lg p-7 sm:p-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-7 space-y-5">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#D6A63A] text-[#0B1F5B] text-[10px] font-mono font-black uppercase">
              {renderIcon(active.icon, 'w-3.5 h-3.5')}
              <span>{active.tag} · CHENNAI</span>
            </div>

            <h3 className="text-2xl sm:text-3xl font-black text-[#FFFFFF] leading-tight">
              {active.title}
            </h3>

            <p className="text-sm text-[#B4B4BE] leading-relaxed">
              {active.description}
            </p>

            <div className="space-y-2.5 pt-1">
              {active.highlights.map((pt) => (
                <div key={pt} className="flex items-start gap-2.5 text-xs text-[#EEF1F9]">
                  <CheckCircle2 className="w-4 h-4 text-[#D6A63A] shrink-0 mt-0.5" />
                  <span>{pt}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="lg:col-span-5 bg-[#141418] rounded-2xl border-2 border-[#D6A63A] p-6 space-y-5">
            <div className="space-y-3">
              <div className="p-3.5 rounded-xl bg-[#1E1E24] border border-[#2C2C35]">
                <div className="flex items-center gap-1.5 text-[10px] font-mono font-bold uppercase text-[#D6A63A]">
                  <Users className="w-3.5 h-3.5" />
                  Expected Crowd
                </div>
                <div className="text-sm font-black text-[#FFFFFF] mt-1">
                  {active.footfall}
                </div>
              </div>

              <div className="p-3.5 rounded-xl bg-[#1E1E24] border border-[#2C2C35]">
                <div className="flex items-center gap-1.5 text-[10px] font-mono font-bold uppercase text-[#D6A63A]">
                  <MapPin className="w-3.5 h-3.5" />
                  Chennai Hotspots
                </div>
                <div className="text-xs font-bold text-[#EEF1F9] mt-1">
                  {active.areas}
                </div>
              </div>
            </div>

            <Link
              href={bookStallHref}
              className="w-full py-3.5 px-5 rounded-full bg-[#D6A63A] hover:bg-[#FFFFFF] text-[#0B1F5B] border-2 border-[#D6A63A] text-xs font-black flex items-center justify-center gap-2 transition-colors"
            >
              Book a Stall for This Event Type
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </TiltCard3D>
    </div>
  );
}

