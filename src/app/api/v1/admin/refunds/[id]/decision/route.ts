// src/app/api/v1/admin/refunds/[id]/decision/route.ts
import { NextResponse } from 'next/server';
import { DataService } from '@/services/dataService';
import { getSession } from '@/lib/auth';

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getSession();
    if (!session || session.role !== 'admin') {
      return NextResponse.json(
        { error: { code: 'FORBIDDEN', message: 'Admin login required.' } },
        { status: 403 }
      );
    }

    const { id } = await params;
    const body = await request.json();

    if (!body.decision || !['approved', 'rejected'].includes(body.decision)) {
      return NextResponse.json(
        { error: { code: 'INVALID_DECISION', message: 'Decision must be approved or rejected.' } },
        { status: 400 }
      );
    }

    const result = await DataService.decideRefundRequest(
      id,
      body.decision,
      body.reviewerId || '00000000-0000-0000-0000-000000000001',
      body.reason
    );

    return NextResponse.json({ data: result });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Refund decision failed';
    return NextResponse.json(
      { error: { code: 'REFUND_DECISION_FAILED', message } },
      { status: 500 }
    );
  }
}
