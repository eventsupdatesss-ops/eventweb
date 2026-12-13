// src/app/api/v1/events/route.ts
import { NextResponse } from 'next/server';
import { getSession } from '@/lib/auth';
import { DataService } from '@/services/dataService';

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const city = searchParams.get('city') || undefined;
    const category = searchParams.get('category') || undefined;
    const search = searchParams.get('search') || undefined;

    const events = await DataService.getPublicEvents({ city, category, search });
    return NextResponse.json({ data: events });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Failed to fetch events';
    return NextResponse.json(
      { error: { code: 'EVENTS_FETCH_FAILED', message } },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const session = await getSession();
    if (!session || (session.role !== 'organizer' && session.role !== 'admin')) {
      return NextResponse.json(
        { error: { code: 'UNAUTHORIZED', message: 'Organizer sign-in required to create events.' } },
        { status: 401 }
      );
    }

    const body = await request.json();
    const title = String(body.title || '').trim();
    const venueName = String(body.venue_name || '').trim();
    const address = String(body.address || '').trim();
    const city = String(body.city || 'Chennai').trim();
    const state = String(body.state || 'Tamil Nadu').trim();
    const pincode = String(body.pincode || '').trim();

    if (!title || !venueName || !address) {
      return NextResponse.json(
        { error: { code: 'MISSING_FIELDS', message: 'Event title, venue name, and full address are required.' } },
        { status: 400 }
      );
    }

    const orgAccount = await DataService.getOrganizerAccountByContact(session.email, session.phone);
    if (
      session.role === 'organizer' &&
      (!orgAccount || !orgAccount.primary_location?.trim() || !orgAccount.address?.trim())
    ) {
      return NextResponse.json(
        {
          error: {
            code: 'PROFILE_INCOMPLETE',
            message: 'Please complete My Profile first before posting an event.',
          },
        },
        { status: 403 }
      );
    }

    interface RawStallType {
      name?: unknown;
      description?: unknown;
      vendor_category?: unknown;
      price_rupees?: unknown;
      total_capacity?: unknown;
    }

    const rawStalls: RawStallType[] = Array.isArray(body.stall_types) ? body.stall_types : [];
    const stallTypes = rawStalls
      .filter((s) => s && String(s.name || '').trim().length > 0)
      .map((s) => ({
        name: String(s.name).trim(),
        description: s.description ? String(s.description).trim() : '',
        vendor_category: String(s.vendor_category || 'All Categories').trim(),
        price_paise: Math.max(0, Math.round(Number(s.price_rupees || 0) * 100)),
        total_capacity: Math.max(1, Number(s.total_capacity || 10)),
      }));

    const totalStalls = Math.max(
      1,
      Number(body.total_stalls || 0) ||
        stallTypes.reduce((sum, s) => sum + s.total_capacity, 0) ||
        20
    );

    const startsAt = body.starts_at
      ? new Date(body.starts_at).toISOString()
      : new Date(Date.now() + 7 * 86400000).toISOString();
    const endsAt = body.ends_at
      ? new Date(body.ends_at).toISOString()
      : new Date(new Date(startsAt).getTime() + 8 * 3600000).toISOString();

    const result = await DataService.createOrganizerEvent({
      organizer_account_id: orgAccount?.id || null,
      organizer_name: String(
        body.organizer_name || orgAccount?.organization_name || (session.role === 'admin' ? 'Event.updates Official' : session.name)
      ),
      organizer_email: body.organizer_email ? String(body.organizer_email).trim() : session.email,
      title,
      description: String(body.description || 'Curated Chennai pop-up & exhibition.').trim(),
      event_category: String(body.event_category || 'Weekend Flea Market').trim(),
      venue_name: venueName,
      address,
      city,
      state,
      pincode,
      venue_map_url: body.venue_map_url ? String(body.venue_map_url).trim() : orgAccount?.venue_map_url || null,
      poster_url: body.poster_url ? String(body.poster_url).trim() : null,
      autoApprove: session.role === 'admin',
      starts_at: startsAt,
      ends_at: endsAt,
      expected_footfall: Number(body.expected_footfall || 2500),
      total_stalls: totalStalls,
      stall_types:
        stallTypes.length > 0
          ? stallTypes
          : [
              {
                name: 'Standard Canopy Stall (6x6 ft)',
                description: 'Includes canopy, 1 table, 2 chairs, and power point',
                vendor_category: 'All Categories',
                price_paise: 350000,
                total_capacity: totalStalls,
              },
            ],
    });

    return NextResponse.json({ data: result }, { status: 201 });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Failed to create event';
    return NextResponse.json(
      { error: { code: 'EVENT_CREATE_FAILED', message } },
      { status: 500 }
    );
  }
}
