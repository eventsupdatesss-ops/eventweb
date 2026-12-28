// src/components/SplashScreen.tsx
'use client';

import { useEffect, useState } from 'react';
import { ArrowRight } from 'lucide-react';

const FAIRY_LIGHTS = [
  { top: '16%', left: '14%', delay: '0s', size: 'w-1.5 h-1.5' },
  { top: '24%', left: '28%', delay: '0.4s', size: 'w-2 h-2' },
  { top: '14%', left: '46%', delay: '0.9s', size: 'w-1.5 h-1.5' },
  { top: '22%', left: '66%', delay: '0.2s', size: 'w-2 h-2' },
  { top: '15%', left: '84%', delay: '0.7s', size: 'w-1.5 h-1.5' },
  { top: '38%', left: '10%', delay: '1.1s', size: 'w-2 h-2' },
  { top: '42%', left: '88%', delay: '0.5s', size: 'w-2 h-2' },
  { top: '68%', left: '18%', delay: '0.3s', size: 'w-1.5 h-1.5' },
  { top: '74%', left: '80%', delay: '0.8s', size: 'w-1.5 h-1.5' },
];

export function SplashScreen() {
  const [phase, setPhase] = useState<'visible' | 'exiting' | 'done'>('visible');

  useEffect(() => {
    const exitTimer = setTimeout(() => {
      setPhase('exiting');
    }, 2050);

    const doneTimer = setTimeout(() => {
      setPhase('done');
    }, 2650);

    return () => {
      clearTimeout(exitTimer);
      clearTimeout(doneTimer);
    };
  }, []);

  function handleDismiss() {
    setPhase('exiting');
    setTimeout(() => setPhase('done'), 500);
  }

  if (phase === 'done') return null;

  return (
    <div
      role="dialog"
      aria-label="Events Update Splash Screen"
      onClick={handleDismiss}
      className={`fixed inset-0 z-[100] flex flex-col items-center justify-center bg-[#061233] overflow-hidden px-6 transition-all duration-600 ease-[cubic-bezier(0.76,0,0.24,1)] cursor-pointer ${
        phase === 'exiting'
          ? 'opacity-0 -translate-y-6 pointer-events-none'
          : 'opacity-100 translate-y-0'
      }`}
    >
      {/* Royal Sapphire to Obsidian Canopy Gradient */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse 68% 58% at 50% 42%, #0F2B75 0%, #091B4C 42%, #040A1E 78%, #02040A 100%)',
        }}
      />

      {/* Draped Pavilion Fairy-Light Arc SVG (echoes the EU Tent Logo) */}
      <svg
        aria-hidden="true"
        viewBox="0 0 1200 320"
        fill="none"
        className="pointer-events-none absolute top-0 left-1/2 -translate-x-1/2 w-[140%] max-w-[1600px] h-auto opacity-55"
      >
        <path
          d="M0 40 Q300 220 600 95 Q900 220 1200 40"
          stroke="url(#fairyGold)"
          strokeWidth="1.25"
        />
        <path
          d="M0 95 Q300 275 600 130 Q900 275 1200 95"
          stroke="url(#fairyGold)"
          strokeWidth="0.9"
          strokeOpacity="0.55"
        />
        <defs>
          <linearGradient id="fairyGold" x1="0" y1="0" x2="1200" y2="0" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#DDB24A" stopOpacity="0" />
            <stop offset="30%" stopColor="#F7E3A8" stopOpacity="0.7" />
            <stop offset="50%" stopColor="#DDB24A" stopOpacity="1" />
            <stop offset="70%" stopColor="#F7E3A8" stopOpacity="0.7" />
            <stop offset="100%" stopColor="#DDB24A" stopOpacity="0" />
          </linearGradient>
        </defs>
      </svg>

      {/* Warm Twinkling Fairy-Light Bokeh Dots */}
      {FAIRY_LIGHTS.map((dot, idx) => (
        <span
          key={idx}
          aria-hidden="true"
          className={`pointer-events-none absolute ${dot.size} rounded-full bg-[#F7E3A8] animate-pulse`}
          style={{
            top: dot.top,
            left: dot.left,
            animationDelay: dot.delay,
            animationDuration: '2.4s',
            boxShadow: '0 0 14px 3px rgba(221, 178, 74, 0.7)',
          }}
        />
      ))}

      {/* Soft Pavilion Glow Directly Behind the Tent Peak */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute w-[360px] h-[300px] sm:w-[540px] sm:h-[380px] rounded-full blur-3xl opacity-45"
        style={{
          background:
            'radial-gradient(circle, rgba(221,178,74,0.34) 0%, rgba(15,43,117,0.35) 55%, transparent 80%)',
        }}
      />

      {/* Center Stage: Pure Transparent EU Tent Logo (No Box / No Pill) */}
      <div className="relative z-10 flex flex-col items-center text-center space-y-6">
        <div className="animate-logo-reveal">
          <img
            src="/brand/logo.png"
            alt="EU Events Update"
            className="w-64 sm:w-88 md:w-[400px] h-auto object-contain select-none drop-shadow-[0_12px_40px_rgba(221,178,74,0.38)]"
          />
        </div>

        {/* Thin Gold Horizon Divider */}
        <div className="w-44 h-[2px] bg-[#0B1F5B]/80 rounded-full overflow-hidden">
          <div className="h-full bg-gradient-to-r from-transparent via-[#F7E3A8] to-[#DDB24A] animate-progress-fill" />
        </div>

        <p className="text-[11px] sm:text-xs font-mono font-bold uppercase tracking-[0.28em] text-gold-gradient">
          Pop-Up Stalls · Real Crowds
        </p>
      </div>

      {/* Subtle Bottom Skip Pill */}
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          handleDismiss();
        }}
        className="absolute bottom-8 z-10 inline-flex items-center gap-1.5 px-5 py-2 rounded-full bg-[#040A1E]/75 hover:bg-[#0B1F5B]/80 border border-[#DDB24A]/40 hover:border-[#DDB24A] text-[11px] font-bold text-[#F7E3A8] backdrop-blur-md transition-all cursor-pointer"
      >
        <span>Enter</span>
        <ArrowRight className="w-3.5 h-3.5" />
      </button>
    </div>
  );
}
