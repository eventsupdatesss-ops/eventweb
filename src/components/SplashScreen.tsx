// src/components/SplashScreen.tsx
'use client';

import { useEffect, useState } from 'react';
import { ArrowRight } from 'lucide-react';

export function SplashScreen() {
  const [phase, setPhase] = useState<'visible' | 'exiting' | 'done'>('visible');

  useEffect(() => {
    const exitTimer = setTimeout(() => {
      setPhase('exiting');
    }, 1750);

    const doneTimer = setTimeout(() => {
      setPhase('done');
    }, 2350);

    return () => {
      clearTimeout(exitTimer);
      clearTimeout(doneTimer);
    };
  }, []);

  function handleDismiss() {
    setPhase('exiting');
    setTimeout(() => setPhase('done'), 450);
  }

  if (phase === 'done') return null;

  return (
    <div
      role="dialog"
      aria-label="Event.updates Splash Screen"
      onClick={handleDismiss}
      className={`fixed inset-0 z-[100] flex flex-col items-center justify-center bg-[#02040A] overflow-hidden px-6 transition-all duration-600 ease-[cubic-bezier(0.76,0,0.24,1)] cursor-pointer ${
        phase === 'exiting'
          ? 'opacity-0 scale-105 pointer-events-none'
          : 'opacity-100 scale-100'
      }`}
    >
      {/* Deep Sapphire & Gold Silk Backdrop */}
      <img
        src="/images/landing-silk-bg.jpg"
        alt=""
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 w-full h-full object-cover object-center opacity-55"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(circle at center, rgba(11,31,91,0.48) 0%, rgba(2,4,10,0.88) 62%, #02040A 100%)',
        }}
      />

      {/* Orbital Silk Gold Halo Rings */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute w-[340px] h-[340px] sm:w-[460px] sm:h-[460px] rounded-full border border-[#DDB24A]/20 animate-[spin_22s_linear_infinite]"
      >
        <span className="absolute -top-1 left-1/2 -translate-x-1/2 w-2 h-2 rounded-full bg-[#DDB24A] shadow-[0_0_12px_#DDB24A]" />
      </div>
      <div
        aria-hidden="true"
        className="pointer-events-none absolute w-[250px] h-[250px] sm:w-[340px] sm:h-[340px] rounded-full border border-[#DDB24A]/30"
      />

      {/* Center Minimal Crest & Kinetic Sweep */}
      <div className="relative z-10 flex flex-col items-center text-center space-y-6 max-w-md">
        <div className="animate-logo-reveal px-8 py-4 rounded-full bg-gradient-to-r from-[#F7E3A8] via-[#DDB24A] to-[#B98B2A] border border-[#F7E3A8]/85 shadow-[0_20px_60px_rgba(221,178,74,0.45)]">
          <img
            src="/brand/logo.png"
            alt="Event.updates"
            className="w-52 sm:w-64 h-auto object-contain select-none"
          />
        </div>

        <p className="text-xs sm:text-sm font-black uppercase tracking-[0.26em] text-gold-gradient">
          Curated Pop-Ups · Direct Stalls
        </p>

        {/* Minimal Gold Sweep Line */}
        <div className="w-44 h-[2px] bg-[#0B1F5B] rounded-full overflow-hidden">
          <div className="h-full bg-gradient-to-r from-[#F7E3A8] via-[#DDB24A] to-[#B98B2A] animate-progress-fill" />
        </div>
      </div>

      {/* Subtle Bottom Skip Pill */}
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          handleDismiss();
        }}
        className="absolute bottom-8 z-10 inline-flex items-center gap-1.5 px-5 py-2 rounded-full silk-glass-soft hover:border-[#DDB24A] text-[11px] font-bold text-[#F7E3A8] transition-colors cursor-pointer"
      >
        <span>Enter</span>
        <ArrowRight className="w-3.5 h-3.5" />
      </button>
    </div>
  );
}
