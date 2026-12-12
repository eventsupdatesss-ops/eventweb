// src/app/api/v1/admin/organizers/[id]/decision/route.ts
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
        { error: { code: 'FORBIDDEN', message: 'Admin authentication required.' } },
        { status: 403 }
      );
    }

    const { id } = await params;
    const body = await request.json();

    if (!body.decision || !['verified', 'rejected'].includes(body.decision)) {
      return NextResponse.json(
        { error: { code: 'INVALID_DECISION', message: 'Decision must be verified or rejected.' } },
        { status: 400 }
      );
    }

    const updated = await DataService.decideOrganizerAccount(id, body.decision);
    return NextResponse.json({ data: updated });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Organizer decision failed';
    return NextResponse.json(
      { error: { code: 'ORGANIZER_DECISION_FAILED', message } },
      { status: 500 }
    );
  }
}

