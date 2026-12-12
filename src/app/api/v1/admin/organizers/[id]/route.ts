// src/app/api/v1/admin/organizers/[id]/route.ts
import { NextResponse } from 'next/server';
import { getSession } from '@/lib/auth';
import { DataService } from '@/services/dataService';

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getSession();
    if (!session || session.role !== 'admin') {
      return NextResponse.json(
        { error: { code: 'FORBIDDEN', message: 'Admin authentication required.' } },
        { status: 403 }
      );
    }

    const { id } = await params;
    const body = await request.json();

    if (!body.organization_name || !body.contact_person || !body.email) {
      return NextResponse.json(
        { error: { code: 'MISSING_FIELDS', message: 'Organization name, contact person, and email are required.' } },
        { status: 400 }
      );
    }

    const saved = await DataService.adminUpsertOrganizer({
      id,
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

    return NextResponse.json({ data: saved });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Failed to update organizer';
    return NextResponse.json(
      { error: { code: 'UPDATE_ORGANIZER_FAILED', message } },
      { status: 500 }
    );
  }
}

