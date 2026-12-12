// src/app/api/v1/organizer/profile/route.ts
import { NextResponse } from 'next/server';
import { getSession } from '@/lib/auth';
import { DataService } from '@/services/dataService';

export async function GET() {
  try {
    const session = await getSession();
    if (!session || (session.role !== 'organizer' && session.role !== 'admin')) {
      return NextResponse.json(
        { error: { code: 'UNAUTHORIZED', message: 'Organizer sign-in required.' } },
        { status: 401 }
      );
    }

    const profile = await DataService.getOrganizerAccountByContact(session.email, session.phone);
    return NextResponse.json({ data: { session, profile } });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Failed to load organizer profile';
    return NextResponse.json(
      { error: { code: 'PROFILE_LOAD_FAILED', message } },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const session = await getSession();
    if (!session || (session.role !== 'organizer' && session.role !== 'admin')) {
      return NextResponse.json(
        { error: { code: 'UNAUTHORIZED', message: 'Organizer sign-in required.' } },
        { status: 401 }
      );
    }

    const body = await request.json();
    const organizationName = String(body.organization_name || '').trim();
    const contactPerson = String(body.contact_person || session.name || 'Organizer').trim();
    const contactPhone = String(body.contact_phone || session.phone || '').trim();
    const primaryLocation = String(body.primary_location || '').trim();
    const address = String(body.address || '').trim();
    const city = String(body.city || 'Chennai').trim();
    const state = String(body.state || 'Tamil Nadu').trim();
    const pincode = String(body.pincode || '').trim();
    const venueMapUrl = body.venue_map_url ? String(body.venue_map_url).trim() : null;
    const bio = body.bio ? String(body.bio).trim() : null;

    if (!organizationName || !primaryLocation) {
      return NextResponse.json(
        { error: { code: 'MISSING_FIELDS', message: 'Organization name and primary location are required.' } },
        { status: 400 }
      );
    }

    const result = await DataService.updateOrganizerProfile({
      email: session.email,
      organization_name: organizationName,
      contact_person: contactPerson,
      contact_phone: contactPhone,
      primary_location: primaryLocation,
      address,
      city,
      state,
      pincode,
      venue_map_url: venueMapUrl,
      bio,
    });

    return NextResponse.json({ data: result });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Failed to save organizer profile';
    return NextResponse.json(
      { error: { code: 'PROFILE_SAVE_FAILED', message } },
      { status: 500 }
    );
  }
}

