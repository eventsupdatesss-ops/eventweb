// src/app/auth/callback/route.ts
import { NextResponse } from 'next/server';
import { createServerSupabaseClient } from '@/lib/supabase/server';
import { setSessionCookie } from '@/lib/auth';
import { hasAdminAccess } from '@/lib/adminAccess';
import { DataService, isSupabaseConfigured } from '@/services/dataService';

export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get('code');
  const roleParam = searchParams.get('role');
  const requestedRole =
    roleParam === 'admin' ? 'admin' : roleParam === 'organizer' ? 'organizer' : 'vendor';

  if (code && isSupabaseConfigured()) {
    const supabase = await createServerSupabaseClient();
    const { data, error } = await supabase.auth.exchangeCodeForSession(code);

    if (!error && data.user) {
      const email = (data.user.email || '').toLowerCase();
      const name =
        (data.user.user_metadata?.full_name as string) ||
        (data.user.user_metadata?.name as string) ||
        email.split('@')[0] ||
        (requestedRole === 'admin'
          ? 'Admin'
          : requestedRole === 'organizer'
          ? 'Organizer'
          : 'Vendor');

      if (requestedRole === 'admin') {
        const authorized = await hasAdminAccess(email, data.user.id);
        if (!authorized) {
          await supabase.auth.signOut();
          return NextResponse.redirect(`${origin}/suriyab?error=unauthorized_admin`);
        }

        await setSessionCookie({
          userId: data.user.id,
          email,
          name,
          role: 'admin',
        });

        return NextResponse.redirect(`${origin}/admin`);
      }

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

  return NextResponse.redirect(
    `${origin}${requestedRole === 'admin' ? '/suriyab' : '/login'}?error=google_auth_failed`
  );
}
