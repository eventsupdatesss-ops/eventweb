// src/components/SplashScreen.tsx
'use client';

import { useEffect, useState } from 'react';
import { Sparkles, ArrowRight } from 'lucide-react';

export function SplashScreen() {
  const [phase, setPhase] = useState<'visible' | 'exiting' | 'done'>('visible');

  useEffect(() => {
    const exitTimer = setTimeout(() => {
      setPhase('exiting');
    }, 1850);

    const doneTimer = setTimeout(() => {
      setPhase('done');
    }, 2450);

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
      aria-label="Event.updates Welcome Splash Screen"
      className={`fixed inset-0 z-[100] flex flex-col items-center justify-between bg-[#FFFFFF] bg-grid-pattern px-6 py-8 transition-all duration-600 ease-[cubic-bezier(0.76,0,0.24,1)] ${
        phase === 'exiting'
          ? '-translate-y-full opacity-95 pointer-events-none'
          : 'translate-y-0 opacity-100'
      }`}
    >
      {/* Top Bar */}
      <div className="w-full max-w-6xl flex items-center justify-between text-[11px] font-mono uppercase tracking-widest text-[#5C657E]">
        <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#0B1F5B] text-[#D6A63A] font-bold">
          <span className="w-2 h-2 rounded-full bg-[#D6A63A] animate-pulse" />
          EVENT.UPDATES // LIVE IN CHENNAI
        </span>
        <span className="hidden sm:inline font-semibold text-[#0B1F5B]">
          COLLEGES · APARTMENTS · POP-UPS · EXPOS
        </span>
      </div>

      {/* Center Stage Full-Screen Logo Reveal */}
      <div className="relative flex flex-col items-center justify-center max-w-3xl w-full my-auto">
        <div
          className="absolute -inset-12 rounded-full opacity-60 blur-3xl pointer-events-none"
          style={{
            background:
              'radial-gradient(circle, rgba(214,166,58,0.35) 0%, rgba(10,10,10,0.04) 55%, transparent 75%)',
          }}
        />

        <div className="relative p-8 sm:p-14 border-2 border-[#0B1F5B] bg-[#FFFFFF]/90 backdrop-blur-xs rounded-3xl shadow-ink-lg w-full flex flex-col items-center">
          <div className="absolute -top-3.5 left-6 px-3 py-0.5 bg-[#D6A63A] border-2 border-[#0B1F5B] rounded-full text-[10px] font-mono font-bold uppercase tracking-widest text-[#0B1F5B] flex items-center gap-1">
            <Sparkles className="w-3 h-3" />
            UNLEASHED EDITION
          </div>

          <div className="animate-logo-reveal w-full flex justify-center">
            <img
              src="/brand/logo.png"
              alt="event.updates unleashed"
              className="w-full max-w-[460px] h-auto object-contain select-none drop-shadow-[0_12px_24px_rgba(10,10,10,0.08)]"
            />
          </div>

          {/* Kinetic Progress Bar */}
          <div className="mt-8 w-full max-w-sm space-y-2.5">
            <div className="h-2.5 w-full bg-[#EEF1F9] border border-[#0B1F5B] rounded-full overflow-hidden p-0.5">
              <div className="h-full bg-[#0B1F5B] rounded-full animate-progress-fill relative">
                <div className="absolute right-0 top-0 bottom-0 w-6 bg-[#D6A63A]" />
              </div>
            </div>
            <div className="flex items-center justify-between text-[10px] font-mono font-bold uppercase tracking-widest text-[#5C657E]">
              <span>Curating Chennai&apos;s Best Events &amp; Stalls</span>
              <span className="text-[#0B1F5B]">★ 2026</span>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Enter Action */}
      <div className="w-full max-w-6xl flex items-center justify-between">
        <span className="text-xs font-mono text-[#5C657E]">
          ✦ Events · Pop-Up Markets · Brand Stalls Across Chennai
        </span>

        <button
          type="button"
          onClick={handleDismiss}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#0B1F5B] text-[#FFFFFF] hover:bg-[#D6A63A] hover:text-[#0B1F5B] border-2 border-[#0B1F5B] text-xs font-bold transition-colors cursor-pointer shadow-ink-sm"
        >
          Enter Event.updates
          <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
}
