// src/app/api/v1/auth/logout/route.ts
import { NextResponse } from 'next/server';
import { clearSessionCookie } from '@/lib/auth';
import { createServerSupabaseClient } from '@/lib/supabase/server';
import { isSupabaseConfigured } from '@/services/dataService';

export async function POST() {
  try {
    await clearSessionCookie();
    if (isSupabaseConfigured()) {
      const supabase = await createServerSupabaseClient();
      await supabase.auth.signOut();
    }
    return NextResponse.json({ data: { loggedOut: true } });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Logout failed';
    return NextResponse.json(
      { error: { code: 'LOGOUT_FAILED', message } },
      { status: 500 }
    );
  }
}
