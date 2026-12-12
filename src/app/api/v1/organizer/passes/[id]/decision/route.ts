// src/app/api/v1/organizer/passes/[id]/decision/route.ts
import { NextResponse } from 'next/server';
import { getSession } from '@/lib/auth';
import { DataService } from '@/services/dataService';

export async function POST(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getSession();
    if (!session || (session.role !== 'organizer' && session.role !== 'admin')) {
      return NextResponse.json(
        { error: { code: 'UNAUTHORIZED', message: 'Organizer or Admin sign-in required.' } },
        { status: 401 }
      );
    }

    const { id } = await context.params;
    const body = await request.json();
    const decision = body.decision as 'approved' | 'rejected';

    if (!decision || !['approved', 'rejected'].includes(decision)) {
      return NextResponse.json(
        { error: { code: 'INVALID_DECISION', message: 'Decision must be approved or rejected.' } },
        { status: 400 }
      );
    }

    const updated = await DataService.decideStallPass({
      passId: id,
      decision,
      actorEmail: session.email,
      stallNumber: body.stall_number ? String(body.stall_number) : undefined,
    });

    return NextResponse.json({ data: updated });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Failed to update stall pass';
    return NextResponse.json(
      { error: { code: 'PASS_DECISION_FAILED', message } },
      { status: 500 }
    );
  }
}

