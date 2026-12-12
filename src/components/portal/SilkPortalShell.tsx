// src/components/portal/SilkPortalShell.tsx
import type { ReactNode } from 'react';

export function SilkPortalShell({ children }: { children: ReactNode }) {
  return (
    <div className="portal-silk relative min-h-screen w-full overflow-hidden bg-[#02040A] text-[#F8FAFC] pt-24">
      {/* Same Black, Royal Blue & Gold Layered Curve Background as Login Page */}
      <img
        src="/images/login-silk-bg.jpg"
        alt=""
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 h-full w-full object-cover object-center opacity-90"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#02040A]/55 via-[#02040A]/30 to-[#02040A]/75"
      />

      {/* Portal Content */}
      <div className="relative z-10">{children}</div>
    </div>
  );
}
