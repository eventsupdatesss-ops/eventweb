// src/app/api/v1/admin/passes/route.ts
import { NextResponse } from 'next/server';
import { getSession } from '@/lib/auth';
import { DataService } from '@/services/dataService';

export async function GET() {
  try {
    const session = await getSession();
    if (!session || session.role !== 'admin') {
      return NextResponse.json(
        { error: { code: 'UNAUTHORIZED', message: 'Admin access required.' } },
        { status: 401 }
      );
    }

    const passes = await DataService.getAllPasses();
    return NextResponse.json({ data: passes });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Failed to fetch passes';
    return NextResponse.json(
      { error: { code: 'PASSES_FETCH_FAILED', message } },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const session = await getSession();
    if (!session || session.role !== 'admin') {
      return NextResponse.json(
        { error: { code: 'UNAUTHORIZED', message: 'Admin access required to issue passes.' } },
        { status: 401 }
      );
    }

    const body = await request.json();
    const eventId = String(body.event_id || '').trim();
    const vendorEmail = String(body.vendor_email || '').trim().toLowerCase();
    const vendorName = String(body.vendor_name || 'Vendor').trim();
    const businessName = String(body.business_name || `${vendorName} Studio`).trim();

    if (!eventId || !vendorEmail) {
      return NextResponse.json(
        { error: { code: 'MISSING_FIELDS', message: 'Event and Vendor email are required.' } },
        { status: 400 }
      );
    }

    const pass = await DataService.issueDirectVendorPass({
      event_id: eventId,
      vendor_email: vendorEmail,
      vendor_name: vendorName,
      vendor_phone: body.vendor_phone ? String(body.vendor_phone) : null,
      business_name: businessName,
      stall_type_name: body.stall_type_name ? String(body.stall_type_name) : undefined,
      stall_number: body.stall_number ? String(body.stall_number) : undefined,
      quantity: Number(body.quantity || 1),
      issued_by: session.email,
    });

    return NextResponse.json({ data: pass }, { status: 201 });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Failed to issue stall pass';
    const isAvailability = message.toLowerCase().includes('remaining');
    return NextResponse.json(
      { error: { code: 'PASS_ISSUE_FAILED', message } },
      { status: isAvailability ? 400 : 500 }
    );
  }
}

