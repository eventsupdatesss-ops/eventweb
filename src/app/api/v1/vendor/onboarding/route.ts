// src/app/api/v1/vendor/onboarding/route.ts
import { NextResponse } from 'next/server';
import { getSession } from '@/lib/auth';
import { DataService, isSupabaseServiceConfigured } from '@/services/dataService';

export async function GET() {
  try {
    const session = await getSession();
    if (!session || session.role !== 'vendor') {
      return NextResponse.json(
        { error: { code: 'UNAUTHORIZED', message: 'Vendor login required.' } },
        { status: 401 }
      );
    }

    const registration = await DataService.getVendorRegistrationByContact(
      session.email,
      session.phone
    );
    return NextResponse.json({
      data: {
        session,
        registration,
        supabaseConfigured: isSupabaseServiceConfigured(),
      },
    });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Failed to fetch onboarding data';
    return NextResponse.json(
      { error: { code: 'FETCH_FAILED', message } },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const session = await getSession();
    if (!session || session.role !== 'vendor') {
      return NextResponse.json(
        { error: { code: 'UNAUTHORIZED', message: 'Please sign in as a vendor first.' } },
        { status: 401 }
      );
    }

    const body = await request.json();

    const existingReg = await DataService.getVendorRegistrationByContact(
      session.email,
      session.phone
    );

    const vendorName = String(body.vendor_name || session.name || 'Vendor').trim();
    const email = String(
      session.email || existingReg?.email || body.email || 'vendor@event.updates'
    )
      .trim()
      .toLowerCase();
    const businessName = String(body.business_name || `${vendorName} Studio`).trim();
    const businessCategory = String(body.business_category || 'Others').trim();
    const contactPhone = String(
      session.phone || existingReg?.contact_phone || body.contact_phone || '+91 00000 00000'
    ).trim();
    const shopLocation = String(body.shop_location || 'Chennai').trim();
    const city = String(body.city || 'Chennai').trim();
    const state = String(body.state || 'Tamil Nadu').trim();
    const pincode = String(body.pincode || '600001').trim();
    const aadharDigits = String(body.aadhar_number || '').replace(/\D/g, '') || '000000000000';
    const aadharCardUrl = String(body.aadhar_card_url || '').trim();
    const aadharCardPath = body.aadhar_card_path ? String(body.aadhar_card_path) : null;
    const businessDescription = String(body.business_description || '').trim();

    interface RawProductInput {
      name?: unknown;
      category?: unknown;
      price_rupees?: unknown;
      description?: unknown;
      image_path?: unknown;
      image_url?: unknown;
    }
    const rawProducts: RawProductInput[] = Array.isArray(body.products) ? body.products : [];
    const validProducts = rawProducts
      .filter((p) => p && String(p.image_url || '').trim().length > 0)
      .slice(0, 5)
      .map((p, idx) => ({
        name: String(p.name || `Product Image ${idx + 1}`).trim(),
        category: String(p.category || businessCategory).trim(),
        price_paise: Math.round(Number(p.price_rupees || 0) * 100),
        description: p.description ? String(p.description).trim() : null,
        image_path: p.image_path ? String(p.image_path) : null,
        image_url: String(p.image_url).trim(),
      }));

    const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
    const validUserId = uuidRegex.test(session.userId) ? session.userId : null;

    const result = await DataService.upsertVendorRegistration({
      user_id: validUserId,
      vendor_name: vendorName,
      email,
      business_name: businessName,
      business_category: businessCategory,
      contact_phone: contactPhone,
      shop_location: shopLocation,
      city,
      state,
      pincode,
      gst_or_fssai: body.gst_or_fssai || null,
      business_description: body.business_description || null,
      aadhar_number: aadharDigits,
      aadhar_card_path: aadharCardPath,
      aadhar_card_url: aadharCardUrl,
      products: validProducts,
    });

    return NextResponse.json({
      data: result.registration,
      persistedTo: result.persistedTo,
    });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Save failed';
    return NextResponse.json(
      { error: { code: 'ONBOARDING_SAVE_FAILED', message } },
      { status: 500 }
    );
  }
}
