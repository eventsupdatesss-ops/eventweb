// src/app/admin/layout.tsx
import type { ReactNode } from 'react';
import { SilkPortalShell } from '@/components/portal/SilkPortalShell';

export default function AdminLayout({ children }: { children: ReactNode }) {
  return <SilkPortalShell>{children}</SilkPortalShell>;
}

