// src/app/api/v1/auth/login/route.ts
import { NextResponse } from 'next/server';
import { getAdminCredentials, setSessionCookie } from '@/lib/auth';
import { createServerSupabaseClient } from '@/lib/supabase/server';
import { isSupabaseConfigured, DataService } from '@/services/dataService';

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const role = body.role as 'vendor' | 'organizer' | 'admin' | undefined;

    if (!role || !['vendor', 'organizer', 'admin'].includes(role)) {
      return NextResponse.json(
        { error: { code: 'INVALID_ROLE', message: 'Invalid portal role.' } },
        { status: 400 }
      );
    }

    // 1. Admin Portal Login
    if (role === 'admin') {
      if (body.demo === true) {
        await setSessionCookie({
          userId: '00000000-0000-0000-0000-000000000001',
          email: getAdminCredentials().email,
          name: 'Event.updates Admin',
          role: 'admin',
        });
        return NextResponse.json({
          data: { role: 'admin', redirectTo: '/admin' },
        });
      }

      const email = String(body.email || '').trim().toLowerCase();
      const password = String(body.password || '');
      if (!email || !email.includes('@')) {
        return NextResponse.json(
          { error: { code: 'INVALID_EMAIL', message: 'Please enter a valid email address.' } },
          { status: 400 }
        );
      }

      const creds = getAdminCredentials();
      let authenticatedUserId: string | null = null;
      let authenticatedName = 'Event.updates Admin';

      if (email === creds.email && password === creds.password) {
        authenticatedUserId = '00000000-0000-0000-0000-000000000001';
      } else if (isSupabaseConfigured() && password) {
        const supabase = await createServerSupabaseClient();
        const { data, error } = await supabase.auth.signInWithPassword({ email, password });
        if (!error && data.user) {
          const { data: profile } = await supabase
            .from('profiles')
            .select('role, full_name')
            .eq('id', data.user.id)
            .maybeSingle();
          if (profile?.role === 'admin') {
            authenticatedUserId = data.user.id;
            authenticatedName = profile.full_name || 'Admin';
          }
        }
      }

      if (!authenticatedUserId) {
        return NextResponse.json(
          { error: { code: 'INVALID_CREDENTIALS', message: 'Invalid administrator email or password.' } },
          { status: 401 }
        );
      }

      await setSessionCookie({
        userId: authenticatedUserId,
        email,
        name: authenticatedName,
        role: 'admin',
      });

      return NextResponse.json({
        data: { role: 'admin', redirectTo: '/admin' },
      });
    }

    // 2. Organizer Sign Up & Login
    if (role === 'organizer') {
      const mode = body.mode === 'login' ? 'login' : 'signup';
      const name = String(body.name || '').trim();
      const orgName = String(body.organization_name || name || 'Organizer Studio').trim();
      const email = String(body.email || '').trim().toLowerCase();
      const phone = String(body.phone || '').trim();
      const phoneDigits = phone.replace(/\D/g, '');

      if (body.provider === 'google') {
        const existingOrg =
          email || phone
            ? await DataService.getOrganizerAccountByContact(email || null, phone || null)
            : null;
        const orgEmail = existingOrg?.email || email || 'organizer@gmail.com';
        const orgPerson = name || existingOrg?.contact_person || 'Organizer';
        const orgPhone = phone || existingOrg?.contact_phone || '';

        const account = await DataService.upsertOrganizerAccountLogin({
          organization_name: existingOrg?.organization_name || `${orgPerson} Events`,
          contact_person: orgPerson,
          email: orgEmail,
          contact_phone: orgPhone || null,
        });

        await setSessionCookie({
          userId: account.id,
          email: orgEmail,
          phone: orgPhone || undefined,
          name: orgPerson,
          role: 'organizer',
        });

        return NextResponse.json({
          data: { role: 'organizer', redirectTo: '/organizer' },
        });
      }

      if (mode === 'signup') {
        if (!name || !email.includes('@') || phoneDigits.length < 10) {
          return NextResponse.json(
            {
              error: {
                code: 'INVALID_INPUT',
                message: 'Please enter your name, 10-digit mobile number, and valid email.',
              },
            },
            { status: 400 }
          );
        }
      }

      const finalEmail = email || 'organizer@gmail.com';
      const account = await DataService.upsertOrganizerAccountLogin({
        organization_name: orgName,
        contact_person: name || 'Organizer',
        email: finalEmail,
        contact_phone: phone || null,
      });

      await setSessionCookie({
        userId: account.id,
        email: finalEmail,
        phone: phone || undefined,
        name: name || account.contact_person,
        role: 'organizer',
      });

      return NextResponse.json({
        data: { role: 'organizer', redirectTo: '/organizer' },
      });
    }

    // 3. Vendor Sign Up & Login
    const mode = body.mode === 'login' ? 'login' : 'signup';
    const name = String(body.name || '').trim();
    const email = String(body.email || '').trim().toLowerCase();
    const phone = String(body.phone || '').trim();
    const phoneDigits = phone.replace(/\D/g, '');

    if (body.provider === 'google') {
      const existingAccount =
        email || phone
          ? await DataService.findVendorAccountByContact(email || null, phone || null)
          : null;

      const googleEmail = existingAccount?.email || email || 'vendor@gmail.com';
      const googleName = name || existingAccount?.vendor_name || 'Vendor';
      const googlePhone = phone || existingAccount?.contact_phone || '';

      const account = await DataService.upsertVendorAccountLogin({
        vendor_name: googleName,
        email: googleEmail,
        contact_phone: googlePhone || null,
      });

      await setSessionCookie({
        userId: account.id,
        email: googleEmail,
        phone: googlePhone || undefined,
        name: googleName,
        role: 'vendor',
      });

      const existingReg = await DataService.getVendorRegistrationByContact(
        googleEmail,
        googlePhone || null
      );

      return NextResponse.json({
        data: {
          role: 'vendor',
          redirectTo: existingReg ? '/vendor' : '/vendor/onboarding',
        },
      });
    }

    if (mode === 'signup') {
      if (!name) {
        return NextResponse.json(
          { error: { code: 'NAME_REQUIRED', message: 'Please enter your full name.' } },
          { status: 400 }
        );
      }
      if (!phoneDigits || phoneDigits.length < 10) {
        return NextResponse.json(
          { error: { code: 'INVALID_PHONE', message: 'Please enter a valid 10-digit mobile number.' } },
          { status: 400 }
        );
      }
      if (!email || !email.includes('@')) {
        return NextResponse.json(
          { error: { code: 'INVALID_EMAIL', message: 'Please enter a valid email address.' } },
          { status: 400 }
        );
      }

      const account = await DataService.upsertVendorAccountLogin({
        vendor_name: name,
        email,
        contact_phone: phone,
      });

      await setSessionCookie({
        userId: account.id,
        email,
        phone,
        name,
        role: 'vendor',
      });

      const existingReg = await DataService.getVendorRegistrationByContact(email, phone);
      return NextResponse.json({
        data: {
          role: 'vendor',
          redirectTo: existingReg ? '/vendor' : '/vendor/onboarding',
        },
      });
    }

    // Login Mode: Google Sign-In (or lookup by registered contact)
    if (body.provider === 'google') {
      const existingAccount =
        email || phone
          ? await DataService.findVendorAccountByContact(email || null, phone || null)
          : null;

      const googleEmail = existingAccount?.email || email || 'vendor@gmail.com';
      const googleName = existingAccount?.vendor_name || name || 'Vendor';
      const googlePhone = existingAccount?.contact_phone || phone || '';

      const account = await DataService.upsertVendorAccountLogin({
        vendor_name: googleName,
        email: googleEmail,
        contact_phone: googlePhone || null,
      });

      await setSessionCookie({
        userId: account.id,
        email: googleEmail,
        phone: googlePhone || undefined,
        name: googleName,
        role: 'vendor',
      });

      const existingReg = await DataService.getVendorRegistrationByContact(
        googleEmail,
        googlePhone || null
      );

      return NextResponse.json({
        data: {
          role: 'vendor',
          redirectTo: existingReg ? '/vendor' : '/vendor/onboarding',
        },
      });
    }

    if (!email && !phoneDigits) {
      return NextResponse.json(
        {
          error: {
            code: 'CONTACT_REQUIRED',
            message: 'Enter your registered mobile number or email address to log in.',
          },
        },
        { status: 400 }
      );
    }

    const existingAccount = await DataService.findVendorAccountByContact(
      email || null,
      phone || null
    );
    const existingReg = await DataService.getVendorRegistrationByContact(
      email || null,
      phone || null
    );

    if (!existingAccount && !existingReg) {
      return NextResponse.json(
        {
          error: {
            code: 'ACCOUNT_NOT_FOUND',
            message: 'No vendor account found with that mobile number or email. Please Sign Up first.',
          },
        },
        { status: 404 }
      );
    }

    const resolvedName = existingReg?.vendor_name || existingAccount?.vendor_name || name || 'Vendor';
    const resolvedEmail = existingReg?.email || existingAccount?.email || email || '';
    const resolvedPhone = existingReg?.contact_phone || existingAccount?.contact_phone || phone || '';
    const resolvedId = existingAccount?.id || existingReg?.id || crypto.randomUUID();

    await setSessionCookie({
      userId: resolvedId,
      email: resolvedEmail,
      phone: resolvedPhone || undefined,
      name: resolvedName,
      role: 'vendor',
    });

    return NextResponse.json({
      data: {
        role: 'vendor',
        redirectTo: existingReg ? '/vendor' : '/vendor/onboarding',
      },
    });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Authentication failed';
    return NextResponse.json(
      { error: { code: 'LOGIN_FAILED', message } },
      { status: 500 }
    );
  }
}
