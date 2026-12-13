// src/lib/adminAccess.ts
import { isAuthorizedAdminEmail } from '@/lib/auth';
import { createAdminSupabaseClient } from '@/lib/supabase/admin';
import { isSupabaseServiceConfigured } from '@/services/dataService';

export async function hasAdminAccess(email: string, userId?: string | null): Promise<boolean> {
  const normalized = email.trim().toLowerCase();
  if (!normalized) return false;

  if (isAuthorizedAdminEmail(normalized)) {
    return true;
  }

  if (isSupabaseServiceConfigured()) {
    try {
      const admin = createAdminSupabaseClient();

      const { data: adminRow } = await admin
        .from('admin_users')
        .select('email')
        .eq('email', normalized)
        .maybeSingle();

      if (adminRow?.email) {
        return true;
      }

      if (userId) {
        const { data: profileRow } = await admin
          .from('profiles')
          .select('role')
          .eq('id', userId)
          .maybeSingle();

        if (profileRow?.role === 'admin') {
          return true;
        }
      }
    } catch {
      // If admin_users table has not been migrated yet, fall back cleanly
    }
  }

  return false;
}

