// src/app/api/v1/admin/vendors/route.ts
import { NextResponse } from 'next/server';
import { getSession } from '@/lib/auth';
import { DataService } from '@/services/dataService';

export async function GET() {
  try {
    const session = await getSession();
    if (!session || session.role !== 'admin') {
      return NextResponse.json(
        { error: { code: 'FORBIDDEN', message: 'Admin authentication required.' } },
        { status: 403 }
      );
    }

    const registrations = await DataService.getAllVendorRegistrations();
    return NextResponse.json({ data: registrations });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Failed to fetch vendor registrations';
    return NextResponse.json(
      { error: { code: 'FETCH_VENDORS_FAILED', message } },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const session = await getSession();
    if (!session || session.role !== 'admin') {
      return NextResponse.json(
        { error: { code: 'FORBIDDEN', message: 'Admin authentication required.' } },
        { status: 403 }
      );
    }

    const body = await request.json();
    if (!body.vendor_name || !body.email || !body.business_name) {
      return NextResponse.json(
        { error: { code: 'MISSING_FIELDS', message: 'Vendor name, email, and brand name are required.' } },
        { status: 400 }
      );
    }

    const saved = await DataService.adminUpsertVendor({
      vendor_name: String(body.vendor_name),
      email: String(body.email),
      business_name: String(body.business_name),
      business_category: String(body.business_category || 'General Retail'),
      contact_phone: String(body.contact_phone || ''),
      shop_location: String(body.shop_location || ''),
      city: String(body.city || 'Chennai'),
      state: String(body.state || 'Tamil Nadu'),
      pincode: String(body.pincode || ''),
      gst_or_fssai: body.gst_or_fssai ? String(body.gst_or_fssai) : null,
      business_description: body.business_description ? String(body.business_description) : null,
      aadhar_number: body.aadhar_number ? String(body.aadhar_number) : 'ADMIN_ADDED',
      aadhar_card_url: body.aadhar_card_url ? String(body.aadhar_card_url) : null,
      verification_status: body.verification_status || 'verified',
    });

    return NextResponse.json({ data: saved }, { status: 201 });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Failed to create vendor';
    return NextResponse.json(
      { error: { code: 'CREATE_VENDOR_FAILED', message } },
      { status: 500 }
    );
  }
}
