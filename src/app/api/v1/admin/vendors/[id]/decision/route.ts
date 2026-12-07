// src/app/api/v1/admin/vendors/[id]/decision/route.ts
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
    const decision = body.decision as 'verified' | 'rejected';

    if (!['verified', 'rejected'].includes(decision)) {
      return NextResponse.json(
        { error: { code: 'INVALID_DECISION', message: 'Decision must be verified or rejected.' } },
        { status: 400 }
      );
    }

    const updated = await DataService.decideVendorRegistration(
      id,
      decision,
      session.email,
      body.reason
    );

    return NextResponse.json({ data: updated });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Vendor decision failed';
    return NextResponse.json(
      { error: { code: 'VENDOR_DECISION_FAILED', message } },
      { status: 500 }
    );
  }
}
