// src/app/vendor/layout.tsx
import type { ReactNode } from 'react';
import { SilkPortalShell } from '@/components/portal/SilkPortalShell';

export default function VendorLayout({ children }: { children: ReactNode }) {
  return <SilkPortalShell>{children}</SilkPortalShell>;
}

