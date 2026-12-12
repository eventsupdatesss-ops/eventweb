// src/app/api/v1/admin/passes/[id]/connect/route.ts
import { NextResponse } from 'next/server';
import { getSession } from '@/lib/auth';
import { DataService } from '@/services/dataService';

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getSession();
    if (!session || session.role !== 'admin') {
      return NextResponse.json(
        { error: { code: 'UNAUTHORIZED', message: 'Admin access required.' } },
        { status: 401 }
      );
    }

    const { id } = await params;
    const body = await request.json().catch(() => ({}));

    if (body.decision === 'rejected') {
      const updated = await DataService.decideStallPass({
        passId: id,
        decision: 'rejected',
        actorEmail: session.email,
      });
      return NextResponse.json({ data: updated });
    }

    const updated = await DataService.adminConnectApplicationToEvent({
      passId: id,
      eventId: body.event_id ? String(body.event_id) : undefined,
      stallTypeId: body.stall_type_id ? String(body.stall_type_id) : undefined,
      stallNumber: body.stall_number ? String(body.stall_number) : undefined,
      adminEmail: session.email,
    });

    return NextResponse.json({ data: updated });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Failed to connect vendor to event';
    const isAvailability = message.toLowerCase().includes('availability') || message.toLowerCase().includes('remaining');
    return NextResponse.json(
      { error: { code: 'CONNECT_FAILED', message } },
      { status: isAvailability ? 400 : 500 }
    );
  }
}

