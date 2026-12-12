// src/app/organizer/layout.tsx
import type { ReactNode } from 'react';
import { SilkPortalShell } from '@/components/portal/SilkPortalShell';

export default function OrganizerLayout({ children }: { children: ReactNode }) {
  return <SilkPortalShell>{children}</SilkPortalShell>;
}

