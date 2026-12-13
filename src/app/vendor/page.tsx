// src/app/vendor/page.tsx
import Link from 'next/link';
import { DataService } from '@/services/dataService';
import { getSession } from '@/lib/auth';
import { formatPaiseToINR, formatDateOnly } from '@/lib/utils';
import {
  Store,
  ArrowRight,
  MapPin,
  Fingerprint,
  Package,
  AlertCircle,
  Lock,
  Ticket,
  Calendar,
  ExternalLink,
} from 'lucide-react';

export const dynamic = 'force-dynamic';

export default async function VendorDashboardPage() {
  const session = await getSession();

  if (!session || session.role !== 'vendor') {
    return (
      <div className="min-h-[75vh] flex items-center justify-center px-4 py-14">
        <div className="max-w-md w-full silk-glass-card rounded-3xl p-8 text-center space-y-5">
          <div className="w-12 h-12 rounded-2xl btn-gold-silk flex items-center justify-center mx-auto">
            <Lock className="w-6 h-6 text-[#07143D]" />
          </div>
          <div className="space-y-2">
            <h1 className="text-2xl sm:text-3xl font-black text-[#FFFFFF]">
              Vendor{' '}
              <span className="text-gold-gradient">Sign-In</span>
            </h1>
            <p className="text-xs text-[#C8D3EE] leading-relaxed">
              Sign in to manage your shop, products, and stall passes.
            </p>
          </div>
          <Link
            href="/vendor/login"
            className="w-full py-3.5 px-5 rounded-full btn-gold-silk text-xs font-extrabold flex items-center justify-center gap-2 transition-all"
          >
            Continue as Vendor
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>
    );
  }

  const [registration, passes] = await Promise.all([
    DataService.getVendorRegistrationByContact(session.email, session.phone),
    DataService.getVendorPasses(session.email),
  ]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-8">
      {/* Midnight Silk Welcome Banner */}
      <div className="silk-glass-card rounded-3xl p-6 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-6 relative overflow-hidden">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-12 -top-12 w-56 h-56 rounded-full bg-[#DDB24A]/12 blur-2xl"
        />
        <div className="relative z-10">
          <h1 className="text-2xl sm:text-4xl font-black text-[#FFFFFF] tracking-tight">
            Vendor <span className="text-gold-gradient">Profile</span>
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-3 shrink-0 relative z-10">
          <Link
            href="/vendor/onboarding"
            className="inline-flex items-center justify-center px-5 py-2.5 rounded-full btn-gold-silk text-xs font-black transition-all"
          >
            {registration ? 'Edit Profile & Products' : 'Complete Profile'}
            <ArrowRight className="w-3.5 h-3.5 ml-1.5" />
          </Link>

          {registration && (
            <Link
              href="/events"
              className="inline-flex items-center justify-center px-5 py-2.5 rounded-full bg-white/10 hover:bg-white/20 text-[#FFFFFF] border border-[#DDB24A]/45 text-xs font-bold backdrop-blur-md transition-colors"
            >
              <Store className="w-4 h-4 mr-1.5 text-[#DDB24A]" />
              Explore Events
            </Link>
          )}
        </div>
      </div>

      {/* Onboarding Status Card */}
      {!registration ? (
        <div className="p-6 sm:p-7 rounded-3xl bg-gradient-to-r from-[#F7E3A8] via-[#DDB24A] to-[#B98B2A] text-[#07143D] shadow-[0_20px_45px_-12px_rgba(221,178,74,0.45)] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <div className="w-10 h-10 rounded-xl bg-[#07143D] text-[#DDB24A] flex items-center justify-center shrink-0">
              <AlertCircle className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-black text-[#07143D]">
                Complete Your Vendor Profile
              </h2>
              <p className="text-xs text-[#07143D]/85 mt-0.5 font-medium">
                Add your shop location, upload Aadhaar card, and upload product photos.
              </p>
            </div>
          </div>
          <Link
            href="/vendor/onboarding"
            className="px-5 py-3 rounded-full bg-[#07143D] text-[#F7E3A8] hover:bg-[#0B1F5B] text-xs font-black shrink-0 text-center transition-colors shadow-lg"
          >
            Get Started →
          </Link>
        </div>
      ) : (
        <div className="silk-glass-card rounded-3xl p-6 sm:p-8 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#DDB24A]/25 pb-4">
            <div>
              <span className="text-[10px] font-mono font-bold uppercase tracking-widest text-[#DDB24A]">
                Brand Profile
              </span>
              <h2 className="text-xl sm:text-2xl font-black text-[#FFFFFF]">
                Verification &amp;{' '}
                <span className="text-gold-gradient">Catalog</span>
              </h2>
            </div>

            <span
              className={`inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full text-xs font-mono font-bold uppercase ${
                registration.verification_status === 'verified'
                  ? 'btn-gold-silk'
                  : registration.verification_status === 'rejected'
                  ? 'bg-red-500/20 text-red-200 border border-red-400/40'
                  : 'bg-white/10 text-[#F7E3A8] border border-[#DDB24A]/40'
              }`}
            >
              {registration.verification_status === 'verified'
                ? '✓ Verified Vendor'
                : registration.verification_status === 'rejected'
                ? 'Declined'
                : 'Pending Admin Review'}
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
            <div className="p-4 rounded-2xl silk-glass-soft space-y-1.5">
              <div className="flex items-center gap-1.5 text-[11px] font-mono font-bold uppercase text-[#DDB24A]">
                <MapPin className="w-3.5 h-3.5 text-[#DDB24A]" />
                Shop Location
              </div>
              <div className="font-bold text-[#FFFFFF]">{registration.shop_location}</div>
              <div className="text-[#B8C4E0]">
                {registration.city}, {registration.state} — {registration.pincode}
              </div>
            </div>

            <div className="p-4 rounded-2xl silk-glass-soft space-y-2">
              <div className="flex items-center gap-1.5 text-[11px] font-mono font-bold uppercase text-[#DDB24A]">
                <Fingerprint className="w-3.5 h-3.5 text-[#DDB24A]" />
                Aadhaar Document
              </div>
              <div className="text-[#4ADE80] font-bold">
                {registration.aadhar_card_url
                  ? '✓ Uploaded'
                  : 'Document pending upload'}
              </div>
              {registration.aadhar_card_url && (
                <a
                  href={registration.aadhar_card_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full btn-gold-silk text-[11px] font-black transition-all"
                >
                  <span>View File</span>
                  <ExternalLink className="w-3 h-3" />
                </a>
              )}
            </div>

            <div className="p-4 rounded-2xl silk-glass-soft space-y-1.5">
              <div className="flex items-center gap-1.5 text-[11px] font-mono font-bold uppercase text-[#DDB24A]">
                <Package className="w-3.5 h-3.5 text-[#DDB24A]" />
                Uploaded Product List
              </div>
              <div className="text-lg font-black text-[#FFFFFF]">
                {registration.products?.length || 0} Product(s)
              </div>
              <Link
                href="/vendor/onboarding"
                className="text-[#DDB24A] hover:text-[#F7E3A8] font-extrabold underline underline-offset-2 inline-block"
              >
                Manage products &amp; photos →
              </Link>
            </div>
          </div>

          {registration.products && registration.products.length > 0 && (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 pt-1">
              {registration.products.map((prod) => (
                <div
                  key={prod.id}
                  className="p-3.5 rounded-2xl silk-glass-soft flex items-center justify-between gap-3.5"
                >
                  <div className="flex items-center gap-3.5 min-w-0">
                    {prod.image_url ? (
                      <img
                        src={prod.image_url}
                        alt={prod.name}
                        className="w-16 h-16 rounded-xl object-cover border border-[#DDB24A]/40 shrink-0"
                      />
                    ) : (
                      <div className="w-16 h-16 rounded-xl bg-[#0B1F5B]/80 border border-[#DDB24A]/30 flex items-center justify-center shrink-0">
                        <Package className="w-5 h-5 text-[#DDB24A]" />
                      </div>
                    )}
                    <div className="min-w-0">
                      <div className="font-extrabold text-xs text-[#FFFFFF] truncate">
                        {prod.name}
                      </div>
                      <div className="text-[11px] text-[#B8C4E0] truncate">{prod.category}</div>
                    </div>
                  </div>
                  {prod.image_url && (
                    <a
                      href={prod.image_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full silk-glass-soft hover:border-[#DDB24A] text-[10px] font-bold text-[#DDB24A] shrink-0"
                    >
                      <span>View</span>
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Digital Stall Passes Section */}
      <div className="silk-glass-card rounded-3xl p-6 sm:p-8 space-y-5">
        <div className="flex items-center justify-between gap-3 border-b border-[#DDB24A]/25 pb-4">
          <h2 className="text-lg sm:text-xl font-black text-[#FFFFFF]">
            My Stall Passes &amp;{' '}
            <span className="text-gold-gradient">Applications</span>
          </h2>
          {registration && (
            <Link
              href="/vendor/bookings"
              className="text-xs font-extrabold text-[#DDB24A] hover:text-[#F7E3A8] inline-flex items-center shrink-0 transition-colors"
            >
              Open Pass Wallet <ArrowRight className="w-3.5 h-3.5 ml-1" />
            </Link>
          )}
        </div>

        {passes.length === 0 ? (
          <div className="py-10 px-6 rounded-2xl border border-dashed border-[#DDB24A]/40 silk-glass-soft flex flex-col items-center justify-center text-center gap-4">
            <Ticket className="w-10 h-10 text-[#DDB24A]" />
            <p className="text-sm font-black text-[#FFFFFF]">
              {registration
                ? 'No stall passes yet.'
                : 'Complete your Vendor Profile first to book stalls and unlock passes.'}
            </p>
            <Link
              href={registration ? '/events' : '/vendor/onboarding'}
              className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full btn-gold-silk text-xs font-black"
            >
              {registration ? 'Browse Events →' : 'Complete Profile →'}
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {passes.map((pass) => (
              <div
                key={pass.id}
                className="rounded-2xl border border-[#DDB24A]/35 overflow-hidden silk-glass-soft"
              >
                <div className="bg-gradient-to-r from-[#0B1F5B] to-[#07143D] text-[#FFFFFF] p-4 flex items-center justify-between border-b border-[#DDB24A]/30">
                  <div>
                    <span className="text-[10px] font-mono font-bold uppercase tracking-widest text-[#DDB24A]">
                      {pass.pass_status === 'issued' ? 'Verified Digital Stall Pass' : 'Stall Application'}
                    </span>
                    <div className="font-mono text-sm font-black mt-0.5 text-[#FFFFFF]">
                      {pass.pass_code} {pass.stall_number ? `· Stall ${pass.stall_number}` : ''}
                    </div>
                  </div>
                  <span
                    className={`px-3 py-1 rounded-full text-[10px] font-mono font-black uppercase ${
                      pass.pass_status === 'issued'
                        ? 'btn-gold-silk'
                        : pass.application_status === 'rejected'
                        ? 'bg-red-500/20 text-red-200 border border-red-400/40'
                        : 'bg-white/10 text-[#FFFFFF] border border-white/20'
                    }`}
                  >
                    {pass.pass_status === 'issued' ? 'Issued' : pass.application_status}
                  </span>
                </div>

                <div className="p-4 space-y-2.5 text-xs">
                  <div className="font-black text-sm text-[#FFFFFF]">{pass.event_title}</div>
                  <div className="flex items-center gap-1.5 text-[#C8D3EE]">
                    <MapPin className="w-3.5 h-3.5 text-[#DDB24A] shrink-0" />
                    <span>
                      {pass.venue_name}, {pass.city}
                    </span>
                  </div>
                  <div className="flex items-center gap-1.5 text-[#C8D3EE]">
                    <Calendar className="w-3.5 h-3.5 text-[#DDB24A] shrink-0" />
                    <span>{formatDateOnly(pass.starts_at)}</span>
                  </div>
                  {pass.venue_map_url && (
                    <a
                      href={pass.venue_map_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full silk-glass-soft hover:border-[#DDB24A] text-[11px] font-bold text-[#DDB24A] hover:text-[#F7E3A8] transition-colors"
                    >
                      <ExternalLink className="w-3 h-3" />
                      <span>Open Venue Map</span>
                    </a>
                  )}
                  <div className="pt-2 border-t border-[#DDB24A]/20 flex items-center justify-between font-bold text-[#FFFFFF]">
                    <span>
                      {pass.stall_type_name} × {pass.quantity}
                    </span>
                    <span className="text-[#DDB24A] font-mono">
                      {formatPaiseToINR(pass.amount_paise)}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
