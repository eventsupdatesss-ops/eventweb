// src/app/api/v1/admin/events/[id]/route.ts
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

    const updated = await DataService.updateAdminEvent(id, {
      title: body.title,
      description: body.description,
      event_category: body.event_category,
      venue_name: body.venue_name,
      address: body.address,
      city: body.city,
      state: body.state,
      pincode: body.pincode,
      venue_map_url: body.venue_map_url,
      poster_url: body.poster_url,
      starts_at: body.starts_at ? new Date(body.starts_at).toISOString() : undefined,
      ends_at: body.ends_at ? new Date(body.ends_at).toISOString() : undefined,
      total_stalls: body.total_stalls !== undefined ? Number(body.total_stalls) : undefined,
      review_status: body.review_status,
    });

    return NextResponse.json({ data: updated });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Failed to update event';
    return NextResponse.json(
      { error: { code: 'EVENT_UPDATE_FAILED', message } },
      { status: 500 }
    );
  }
}

