// src/app/api/v1/admin/passes/[id]/route.ts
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
        { error: { code: 'UNAUTHORIZED', message: 'Admin access required.' } },
        { status: 401 }
      );
    }

    const { id } = await params;
    const body = await request.json();

    const updated = await DataService.updateAdminPass(id, {
      event_id: body.event_id ? String(body.event_id) : undefined,
      vendor_name: body.vendor_name,
      vendor_email: body.vendor_email,
      vendor_phone: body.vendor_phone,
      business_name: body.business_name,
      stall_type_name: body.stall_type_name,
      stall_number: body.stall_number,
      quantity: body.quantity !== undefined ? Number(body.quantity) : undefined,
      amount_paise: body.amount_paise !== undefined ? Number(body.amount_paise) : undefined,
      venue_map_url: body.venue_map_url,
      message: body.message,
      pass_status: body.pass_status,
    });

    return NextResponse.json({ data: updated });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Failed to update stall pass';
    return NextResponse.json(
      { error: { code: 'PASS_UPDATE_FAILED', message } },
      { status: 500 }
    );
  }
}

