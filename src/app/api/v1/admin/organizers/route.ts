// src/app/api/v1/admin/organizers/route.ts
import { NextResponse } from 'next/server';
import { getSession } from '@/lib/auth';
import { DataService } from '@/services/dataService';

export async function GET() {
  try {
    const session = await getSession();
    if (!session || session.role !== 'admin') {
      return NextResponse.json(
        { error: { code: 'FORBIDDEN', message: 'Admin authentication required.' } },
        { status: 403 }
      );
    }

    const organizers = await DataService.getAllOrganizerAccounts();
    return NextResponse.json({ data: organizers });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Failed to fetch organizers';
    return NextResponse.json(
      { error: { code: 'FETCH_ORGANIZERS_FAILED', message } },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const session = await getSession();
    if (!session || session.role !== 'admin') {
      return NextResponse.json(
        { error: { code: 'FORBIDDEN', message: 'Admin authentication required.' } },
        { status: 403 }
      );
    }

    const body = await request.json();
    if (!body.organization_name || !body.contact_person || !body.email) {
      return NextResponse.json(
        { error: { code: 'MISSING_FIELDS', message: 'Organization name, contact person, and email are required.' } },
        { status: 400 }
      );
    }

    const saved = await DataService.adminUpsertOrganizer({
      organization_name: String(body.organization_name),
      contact_person: String(body.contact_person),
      email: String(body.email),
      contact_phone: body.contact_phone ? String(body.contact_phone) : null,
      primary_location: String(body.primary_location || ''),
      address: String(body.address || ''),
      city: String(body.city || 'Chennai'),
      state: String(body.state || 'Tamil Nadu'),
      pincode: String(body.pincode || ''),
      venue_map_url: body.venue_map_url ? String(body.venue_map_url) : null,
      bio: body.bio ? String(body.bio) : null,
      verification_status: body.verification_status || 'verified',
    });

    return NextResponse.json({ data: saved }, { status: 201 });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Failed to add organizer';
    return NextResponse.json(
      { error: { code: 'CREATE_ORGANIZER_FAILED', message } },
      { status: 500 }
    );
  }
}

