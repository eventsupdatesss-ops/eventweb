// src/app/api/v1/applications/route.ts
import { NextResponse } from 'next/server';
import { getSession } from '@/lib/auth';
import { DataService } from '@/services/dataService';

export async function GET(request: Request) {
  try {
    const session = await getSession();
    const { searchParams } = new URL(request.url);
    const role = searchParams.get('role') || session?.role || 'vendor';

    if (role === 'organizer') {
      const passes = await DataService.getOrganizerPasses(session?.email);
      return NextResponse.json({ data: passes });
    } else if (role === 'admin') {
      const passes = await DataService.getAllPasses();
      return NextResponse.json({ data: passes });
    } else {
      const passes = await DataService.getVendorPasses(session?.email);
      return NextResponse.json({ data: passes });
    }
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Failed to fetch applications';
    return NextResponse.json(
      { error: { code: 'APPLICATIONS_FETCH_FAILED', message } },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const session = await getSession();
    if (!session || session.role !== 'vendor') {
      return NextResponse.json(
        { error: { code: 'UNAUTHORIZED', message: 'Please sign in as a vendor to apply for a stall.' } },
        { status: 401 }
      );
    }

    const body = await request.json();

    if (!body.eventId || !body.quantity || Number(body.quantity) < 1) {
      return NextResponse.json(
        { error: { code: 'INVALID_INPUT', message: 'Valid eventId and positive quantity are required.' } },
        { status: 400 }
      );
    }

    const reg = await DataService.getVendorRegistrationByContact(session.email, session.phone);
    if (!reg) {
      return NextResponse.json(
        { error: { code: 'PROFILE_INCOMPLETE', message: 'Please complete your Vendor Profile before booking a stall.' } },
        { status: 403 }
      );
    }

    const passRecord = await DataService.submitStallApplication({
      event_id: String(body.eventId),
      stall_type_id: body.stallTypeId ? String(body.stallTypeId) : null,
      vendor_email: session.email,
      vendor_name: reg?.vendor_name || session.name,
      vendor_phone: reg?.contact_phone || session.phone || null,
      business_name: reg?.business_name || `${session.name} Studio`,
      quantity: Number(body.quantity),
      message: body.message ? String(body.message) : null,
    });

    return NextResponse.json({ data: passRecord }, { status: 201 });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Failed to submit application';
    return NextResponse.json(
      { error: { code: 'APPLICATION_SUBMIT_FAILED', message } },
      { status: 500 }
    );
  }
}
