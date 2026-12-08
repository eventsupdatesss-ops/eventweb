// src/app/auth/callback/route.ts
import { NextResponse } from 'next/server';
import { createServerSupabaseClient } from '@/lib/supabase/server';
import { setSessionCookie } from '@/lib/auth';
import { DataService, isSupabaseConfigured } from '@/services/dataService';

export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get('code');
  const requestedRole = searchParams.get('role') === 'organizer' ? 'organizer' : 'vendor';

  if (code && isSupabaseConfigured()) {
    const supabase = await createServerSupabaseClient();
    const { data, error } = await supabase.auth.exchangeCodeForSession(code);

    if (!error && data.user) {
      const email = (data.user.email || '').toLowerCase();
      const name =
        (data.user.user_metadata?.full_name as string) ||
        (data.user.user_metadata?.name as string) ||
        email.split('@')[0] ||
        (requestedRole === 'organizer' ? 'Organizer' : 'Vendor');

      if (requestedRole === 'organizer') {
        const orgAccount = await DataService.upsertOrganizerAccountLogin({
          organization_name: `${name} Events`,
          contact_person: name,
          email: email || null,
          contact_phone: null,
        });

        await setSessionCookie({
          userId: orgAccount.id,
          email,
          name,
          role: 'organizer',
        });

        return NextResponse.redirect(`${origin}/organizer`);
      }

      const account = await DataService.upsertVendorAccountLogin({
        vendor_name: name,
        email: email || null,
        contact_phone: null,
      });

      await setSessionCookie({
        userId: account.id,
        email,
        name,
        role: 'vendor',
      });

      const existingReg = await DataService.getVendorRegistrationByContact(email, null);
      return NextResponse.redirect(
        `${origin}${existingReg ? '/vendor' : '/vendor/onboarding'}`
      );
    }
  }

  return NextResponse.redirect(`${origin}/login?error=google_auth_failed`);
}

