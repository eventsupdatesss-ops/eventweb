// src/services/dataService.ts
// Authoritative Data Access Service for Events, Applications, Bookings, and Refunds
// Supports both Supabase Database and In-Memory Demo Fallback for local sandbox testing.

import { createServerSupabaseClient } from '@/lib/supabase/server';
import { createAdminSupabaseClient } from '@/lib/supabase/admin';
import type { 
  EventItem, 
  EventStallType, 
  Application, 
  Booking, 
  Payment, 
  RefundRequest, 
  Profile,
  OrganizerProfile,
  VendorProfile,
  VendorRegistration,
  VendorProduct,
  NotificationItem,
  AdminAuditLog
} from '@/types/database';

export function isSupabaseConfigured(): boolean {
  return Boolean(
    process.env.NEXT_PUBLIC_SUPABASE_URL && 
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY &&
    !process.env.NEXT_PUBLIC_SUPABASE_URL.includes('your-project-id')
  );
}

export function isSupabaseServiceConfigured(): boolean {
  return Boolean(
    isSupabaseConfigured() &&
    process.env.SUPABASE_SERVICE_ROLE_KEY &&
    !process.env.SUPABASE_SERVICE_ROLE_KEY.includes('your-supabase-service-role-key')
  );
}

// In-Memory Seed Storage for Immediate Sandbox / Demo Verification
const DEMO_PROFILES: Profile[] = [
  {
    id: '00000000-0000-0000-0000-000000000001',
    full_name: 'Event.updates System Admin',
    phone: '+919876543210',
    role: 'admin',
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: '00000000-0000-0000-0000-000000000002',
    full_name: 'Kavita Sharma',
    phone: '+919812345678',
    role: 'organizer',
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: '00000000-0000-0000-0000-000000000003',
    full_name: 'Rohan Verma',
    phone: '+919765432109',
    role: 'vendor',
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
];

const DEMO_ORGANIZER: OrganizerProfile = {
  id: '11111111-1111-1111-1111-111111111111',
  user_id: '00000000-0000-0000-0000-000000000002',
  organization_name: 'Bengaluru Cultural Expos Pvt Ltd',
  contact_person: 'Kavita Sharma',
  business_email: 'kavita@bangaloreculturalexpos.in',
  business_phone: '+919812345678',
  address: 'Indiranagar 100ft Road, Bengaluru, Karnataka',
  verification_status: 'verified',
  created_at: new Date().toISOString(),
  updated_at: new Date().toISOString(),
};

const DEMO_VENDOR: VendorProfile = {
  id: '22222222-2222-2222-2222-222222222222',
  user_id: '00000000-0000-0000-0000-000000000003',
  business_name: 'Clay & Craft Studio',
  business_category: 'Handmade Ceramics & Pottery',
  contact_phone: '+919765432109',
  business_description: 'Handcrafted artisanal ceramics, dinnerware, and terracotta home decor items.',
  created_at: new Date().toISOString(),
  updated_at: new Date().toISOString(),
};

const inMemoryEvents: EventItem[] = [];

const inMemoryStallTypes: EventStallType[] = [];

const inMemoryApplications: Application[] = [];

const inMemoryBookings: Booking[] = [];

const inMemoryPayments: Payment[] = [];

const inMemoryRefunds: RefundRequest[] = [];

const inMemoryNotifications: NotificationItem[] = [];
const inMemoryAuditLogs: AdminAuditLog[] = [];

interface VendorAccountRecord {
  id: string;
  vendor_name: string;
  email: string | null;
  contact_phone: string | null;
  last_login_at: string;
}

interface SandboxVendorStore {
  vendorAccounts: VendorAccountRecord[];
  vendorRegistrations: VendorRegistration[];
  vendorProducts: VendorProduct[];
}

const globalForSandbox = globalThis as unknown as {
  __eventUpdatesSandboxStore?: SandboxVendorStore;
};

if (!globalForSandbox.__eventUpdatesSandboxStore) {
  globalForSandbox.__eventUpdatesSandboxStore = {
    vendorAccounts: [],
    vendorRegistrations: [],
    vendorProducts: [],
  };
}

const inMemoryVendorAccounts = globalForSandbox.__eventUpdatesSandboxStore.vendorAccounts;
const inMemoryVendorRegistrations = globalForSandbox.__eventUpdatesSandboxStore.vendorRegistrations;
const inMemoryVendorProducts = globalForSandbox.__eventUpdatesSandboxStore.vendorProducts;

// ==============================================================================
// DOMAIN SERVICES
// ==============================================================================

export const DataService = {
  // Profiles
  async getProfile(userId: string): Promise<Profile | null> {
    return DEMO_PROFILES.find((p) => p.id === userId) || null;
  },

  async getOrganizerProfile(userId: string): Promise<OrganizerProfile | null> {
    if (DEMO_ORGANIZER.user_id === userId) return DEMO_ORGANIZER;
    return DEMO_ORGANIZER; // fallback demo
  },

  async getVendorProfile(userId: string): Promise<VendorProfile | null> {
    if (DEMO_VENDOR.user_id === userId) return DEMO_VENDOR;
    return DEMO_VENDOR; // fallback demo
  },

  // Events Discovery
  async getPublicEvents(filters?: {
    city?: string;
    category?: string;
    search?: string;
  }): Promise<EventItem[]> {
    let events = inMemoryEvents.filter(
      (e) => e.publication_status === 'published' && e.review_status === 'approved'
    );

    if (filters?.city && filters.city !== 'All Cities') {
      events = events.filter((e) => e.city.toLowerCase() === filters.city!.toLowerCase());
    }

    if (filters?.category && filters.category !== 'All Categories') {
      events = events.filter((e) => e.event_category.toLowerCase() === filters.category!.toLowerCase());
    }

    if (filters?.search) {
      const q = filters.search.toLowerCase();
      events = events.filter(
        (e) =>
          e.title.toLowerCase().includes(q) ||
          e.venue_name.toLowerCase().includes(q) ||
          e.city.toLowerCase().includes(q) ||
          e.description.toLowerCase().includes(q)
      );
    }

    return events;
  },

  async getEventById(eventId: string): Promise<EventItem | null> {
    return inMemoryEvents.find((e) => e.id === eventId) || null;
  },

  async getStallTypesForEvent(eventId: string): Promise<EventStallType[]> {
    const stalls = inMemoryStallTypes.filter((s) => s.event_id === eventId);
    return stalls.map((stall) => {
      // Calculate live available capacity
      const allocated = inMemoryBookings
        .filter(
          (b) =>
            b.stall_type_id === stall.id &&
            (b.status === 'confirmed' ||
              (b.status === 'pending_payment' && new Date(b.hold_expires_at) > new Date()))
        )
        .reduce((sum, b) => sum + b.quantity, 0);

      return {
        ...stall,
        available_capacity: Math.max(0, stall.total_capacity - allocated),
      };
    });
  },

  async createEvent(eventData: Omit<EventItem, 'id' | 'created_at' | 'updated_at'>, stallTypes: Omit<EventStallType, 'id' | 'event_id' | 'created_at' | 'updated_at'>[]): Promise<EventItem> {
    const newEvent: EventItem = {
      ...eventData,
      id: crypto.randomUUID(),
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };
    inMemoryEvents.push(newEvent);

    stallTypes.forEach((st) => {
      inMemoryStallTypes.push({
        ...st,
        id: crypto.randomUUID(),
        event_id: newEvent.id,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      });
    });

    return newEvent;
  },

  // Applications
  async submitApplication(params: {
    eventId: string;
    vendorId: string;
    stallTypeId: string;
    quantity: number;
    message?: string;
  }): Promise<Application> {
    // 1. Prevent duplicate active pending applications
    const existing = inMemoryApplications.find(
      (a) =>
        a.event_id === params.eventId &&
        a.vendor_id === params.vendorId &&
        a.stall_type_id === params.stallTypeId &&
        a.status === 'pending'
    );
    if (existing) {
      throw new Error('DUPLICATE_APPLICATION: You already have a pending application for this stall type.');
    }

    // 2. Validate stall exists
    const stall = inMemoryStallTypes.find((s) => s.id === params.stallTypeId);
    if (!stall) throw new Error('STALL_TYPE_NOT_FOUND');

    const app: Application = {
      id: crypto.randomUUID(),
      event_id: params.eventId,
      vendor_id: params.vendorId,
      stall_type_id: params.stallTypeId,
      quantity: params.quantity,
      message: params.message || null,
      status: 'pending',
      decision_by: null,
      decision_at: null,
      decision_reason: null,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };

    inMemoryApplications.push(app);
    return app;
  },

  async getVendorApplications(vendorId: string): Promise<Application[]> {
    return inMemoryApplications
      .filter((a) => a.vendor_id === vendorId)
      .map((a) => ({
        ...a,
        event: inMemoryEvents.find((e) => e.id === a.event_id),
        stall_type: inMemoryStallTypes.find((s) => s.id === a.stall_type_id),
      }));
  },

  async getOrganizerApplications(organizerId: string): Promise<Application[]> {
    const eventIds = inMemoryEvents
      .filter((e) => e.organizer_id === organizerId)
      .map((e) => e.id);

    return inMemoryApplications
      .filter((a) => eventIds.includes(a.event_id))
      .map((a) => ({
        ...a,
        event: inMemoryEvents.find((e) => e.id === a.event_id),
        stall_type: inMemoryStallTypes.find((s) => s.id === a.stall_type_id),
        vendor: DEMO_VENDOR,
      }));
  },

  // Atomic Application Decision & Inventory Hold Creation
  async decideApplication(params: {
    applicationId: string;
    decision: 'approved' | 'rejected';
    decisionBy: string;
    reason?: string;
    holdDurationMinutes?: number;
  }): Promise<{ application: Application; booking?: Booking }> {
    const appIndex = inMemoryApplications.findIndex((a) => a.id === params.applicationId);
    if (appIndex === -1) throw new Error('APPLICATION_NOT_FOUND');

    const app = inMemoryApplications[appIndex];
    if (app.status !== 'pending') {
      throw new Error(`INVALID_STATUS: Application is already ${app.status}`);
    }

    if (params.decision === 'rejected') {
      app.status = 'rejected';
      app.decision_by = params.decisionBy;
      app.decision_at = new Date().toISOString();
      app.decision_reason = params.reason || null;
      app.updated_at = new Date().toISOString();
      return { application: app };
    }

    // APPROVAL: Atomic capacity check and 30-min hold creation
    const stall = inMemoryStallTypes.find((s) => s.id === app.stall_type_id);
    if (!stall) throw new Error('STALL_TYPE_NOT_FOUND');

    const allocated = inMemoryBookings
      .filter(
        (b) =>
          b.stall_type_id === stall.id &&
          (b.status === 'confirmed' ||
            (b.status === 'pending_payment' && new Date(b.hold_expires_at) > new Date()))
      )
      .reduce((sum, b) => sum + b.quantity, 0);

    const available = stall.total_capacity - allocated;
    if (available < app.quantity) {
      throw new Error(`CAPACITY_UNAVAILABLE: Only ${available} stalls available, requested ${app.quantity}`);
    }

    // Update Application
    app.status = 'approved';
    app.decision_by = params.decisionBy;
    app.decision_at = new Date().toISOString();
    app.decision_reason = params.reason || 'Application approved';
    app.updated_at = new Date().toISOString();

    // Create Booking Hold
    const holdDuration = params.holdDurationMinutes || 30;
    const expiresAt = new Date(Date.now() + holdDuration * 60 * 1000).toISOString();
    const totalAmount = stall.price_paise * app.quantity;

    const booking: Booking = {
      id: crypto.randomUUID(),
      application_id: app.id,
      vendor_id: app.vendor_id,
      event_id: app.event_id,
      stall_type_id: app.stall_type_id,
      quantity: app.quantity,
      unit_price_paise: stall.price_paise,
      total_amount_paise: totalAmount,
      currency: stall.currency,
      status: 'pending_payment',
      hold_expires_at: expiresAt,
      confirmed_at: null,
      cancelled_at: null,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };

    inMemoryBookings.push(booking);

    // Create Notification
    inMemoryNotifications.unshift({
      id: crypto.randomUUID(),
      recipient_id: app.vendor_id,
      title: 'Stall Application Approved!',
      message: `Your application for ${stall.name} has been approved. Please pay ₹${totalAmount / 100} within ${holdDuration} minutes to secure your stall.`,
      type: 'application_approved',
      related_entity_type: 'booking',
      related_entity_id: booking.id,
      read: false,
      delivery_status: 'in_app',
      created_at: new Date().toISOString(),
    });

    return { application: app, booking };
  },

  // Bookings
  async getBookingById(bookingId: string): Promise<Booking | null> {
    const booking = inMemoryBookings.find((b) => b.id === bookingId);
    if (!booking) return null;

    // Check if expired
    if (booking.status === 'pending_payment' && new Date(booking.hold_expires_at) <= new Date()) {
      booking.status = 'expired';
      booking.updated_at = new Date().toISOString();
    }

    return {
      ...booking,
      event: inMemoryEvents.find((e) => e.id === booking.event_id),
      stall_type: inMemoryStallTypes.find((s) => s.id === booking.stall_type_id),
      vendor: DEMO_VENDOR,
    };
  },

  async getVendorBookings(vendorId: string): Promise<Booking[]> {
    return inMemoryBookings
      .filter((b) => b.vendor_id === vendorId)
      .map((b) => {
        if (b.status === 'pending_payment' && new Date(b.hold_expires_at) <= new Date()) {
          b.status = 'expired';
        }
        return {
          ...b,
          event: inMemoryEvents.find((e) => e.id === b.event_id),
          stall_type: inMemoryStallTypes.find((s) => s.id === b.stall_type_id),
        };
      });
  },

  // Confirm Verified Payment
  async confirmPayment(bookingId: string, paymentDetails: {
    providerOrderId: string;
    providerPaymentId: string;
    amountPaise: number;
  }): Promise<Booking> {
    const booking = inMemoryBookings.find((b) => b.id === bookingId);
    if (!booking) throw new Error('BOOKING_NOT_FOUND');

    if (booking.status === 'confirmed') return booking;

    booking.status = 'confirmed';
    booking.confirmed_at = new Date().toISOString();
    booking.updated_at = new Date().toISOString();

    const payment: Payment = {
      id: crypto.randomUUID(),
      booking_id: booking.id,
      provider: 'razorpay',
      provider_order_id: paymentDetails.providerOrderId,
      provider_payment_id: paymentDetails.providerPaymentId,
      amount_paise: paymentDetails.amountPaise,
      currency: 'INR',
      status: 'succeeded',
      idempotency_key: paymentDetails.providerPaymentId,
      paid_at: new Date().toISOString(),
      failure_reason: null,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };
    inMemoryPayments.push(payment);

    // Notify Vendor & Organizer
    inMemoryNotifications.unshift({
      id: crypto.randomUUID(),
      recipient_id: booking.vendor_id,
      title: 'Booking Confirmed!',
      message: `Your booking for stall at ${inMemoryEvents.find((e) => e.id === booking.event_id)?.title} is confirmed. Payment ID: ${paymentDetails.providerPaymentId}`,
      type: 'booking_confirmed',
      related_entity_type: 'booking',
      related_entity_id: booking.id,
      read: false,
      delivery_status: 'in_app',
      created_at: new Date().toISOString(),
    });

    return booking;
  },

  // Refunds
  async submitRefundRequest(params: {
    bookingId: string;
    requestedBy: string;
    reason: string;
  }): Promise<RefundRequest> {
    const booking = inMemoryBookings.find((b) => b.id === params.bookingId);
    if (!booking) throw new Error('BOOKING_NOT_FOUND');
    if (booking.status !== 'confirmed') throw new Error('REFUND_NOT_ELIGIBLE: Only confirmed bookings can request refund.');

    const refund: RefundRequest = {
      id: crypto.randomUUID(),
      booking_id: booking.id,
      payment_id: inMemoryPayments.find((p) => p.booking_id === booking.id)?.id || 'mock-payment-id',
      requested_by: params.requestedBy,
      reason: params.reason,
      status: 'requested',
      amount_paise: booking.total_amount_paise,
      reviewed_by: null,
      reviewed_at: null,
      rejection_reason: null,
      provider_refund_id: null,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };

    inMemoryRefunds.push(refund);
    return refund;
  },

  async getAllRefundRequests(): Promise<RefundRequest[]> {
    return inMemoryRefunds.map((r) => ({
      ...r,
      booking: inMemoryBookings.find((b) => b.id === r.booking_id),
    }));
  },

  async decideRefundRequest(refundId: string, decision: 'approved' | 'rejected', reviewerId: string, reason?: string): Promise<RefundRequest> {
    const refund = inMemoryRefunds.find((r) => r.id === refundId);
    if (!refund) throw new Error('REFUND_REQUEST_NOT_FOUND');

    refund.status = decision === 'approved' ? 'succeeded' : 'rejected';
    refund.reviewed_by = reviewerId;
    refund.reviewed_at = new Date().toISOString();
    refund.rejection_reason = reason || null;
    refund.provider_refund_id = decision === 'approved' ? `rfnd_${crypto.randomUUID().slice(0, 8)}` : null;
    refund.updated_at = new Date().toISOString();

    if (decision === 'approved') {
      const b = inMemoryBookings.find((bk) => bk.id === refund.booking_id);
      if (b) {
        b.status = 'cancelled';
        b.cancelled_at = new Date().toISOString();
      }
    }

    return refund;
  },

  // Notifications
  async getNotifications(userId: string): Promise<NotificationItem[]> {
    return inMemoryNotifications.filter((n) => n.recipient_id === userId);
  },

  // Admin queues
  async getAdminEvents(): Promise<EventItem[]> {
    return inMemoryEvents;
  },

  async decideAdminEvent(eventId: string, decision: 'approved' | 'rejected', reason?: string): Promise<EventItem> {
    const event = inMemoryEvents.find((e) => e.id === eventId);
    if (!event) throw new Error('EVENT_NOT_FOUND');

    event.review_status = decision;
    if (decision === 'approved') {
      event.publication_status = 'published';
      event.published_at = new Date().toISOString();
    } else {
      event.rejection_reason = reason || null;
    }
    event.updated_at = new Date().toISOString();
    return event;
  },

  async upsertVendorAccountLogin(input: {
    vendor_name: string;
    email?: string | null;
    contact_phone?: string | null;
  }): Promise<{ id: string }> {
    const normalizedEmail = input.email ? input.email.trim().toLowerCase() : null;
    const normalizedPhone = input.contact_phone ? input.contact_phone.trim() : null;
    const now = new Date().toISOString();

    if (isSupabaseServiceConfigured()) {
      const admin = createAdminSupabaseClient();

      if (normalizedEmail) {
        const { data: existingByEmail } = await admin
          .from('vendor_accounts')
          .select('id')
          .eq('email', normalizedEmail)
          .maybeSingle();

        if (existingByEmail?.id) {
          await admin
            .from('vendor_accounts')
            .update({
              vendor_name: input.vendor_name.trim(),
              contact_phone: normalizedPhone || undefined,
              last_login_at: now,
              updated_at: now,
            })
            .eq('id', existingByEmail.id);
          return { id: existingByEmail.id };
        }
      }

      if (normalizedPhone) {
        const { data: existingByPhone } = await admin
          .from('vendor_accounts')
          .select('id')
          .eq('contact_phone', normalizedPhone)
          .maybeSingle();

        if (existingByPhone?.id) {
          await admin
            .from('vendor_accounts')
            .update({
              vendor_name: input.vendor_name.trim(),
              email: normalizedEmail || undefined,
              last_login_at: now,
              updated_at: now,
            })
            .eq('id', existingByPhone.id);
          return { id: existingByPhone.id };
        }
      }

      const { data: inserted, error } = await admin
        .from('vendor_accounts')
        .insert({
          vendor_name: input.vendor_name.trim(),
          email: normalizedEmail,
          contact_phone: normalizedPhone,
          last_login_at: now,
          created_at: now,
          updated_at: now,
        })
        .select('id')
        .single();

      if (!error && inserted?.id) {
        return { id: inserted.id };
      }
    }

    const cleanPhone = normalizedPhone ? normalizedPhone.replace(/\D/g, '') : '';
    const existingIdx = inMemoryVendorAccounts.findIndex(
      (a) =>
        (normalizedEmail && a.email === normalizedEmail) ||
        (cleanPhone && (a.contact_phone || '').replace(/\D/g, '') === cleanPhone)
    );

    if (existingIdx >= 0) {
      inMemoryVendorAccounts[existingIdx] = {
        ...inMemoryVendorAccounts[existingIdx],
        vendor_name: input.vendor_name.trim(),
        email: normalizedEmail || inMemoryVendorAccounts[existingIdx].email,
        contact_phone: normalizedPhone || inMemoryVendorAccounts[existingIdx].contact_phone,
        last_login_at: now,
      };
      return { id: inMemoryVendorAccounts[existingIdx].id };
    }

    const newAcc: VendorAccountRecord = {
      id: `vendor_${Buffer.from(normalizedEmail || normalizedPhone || input.vendor_name).toString('hex').slice(0, 24)}`,
      vendor_name: input.vendor_name.trim(),
      email: normalizedEmail,
      contact_phone: normalizedPhone,
      last_login_at: now,
    };
    inMemoryVendorAccounts.push(newAcc);
    return { id: newAcc.id };
  },

  async findVendorAccountByContact(
    email?: string | null,
    phone?: string | null
  ): Promise<VendorAccountRecord | null> {
    const normalizedEmail = email ? email.trim().toLowerCase() : null;
    const cleanPhone = (phone || '').replace(/\D/g, '');

    if (isSupabaseServiceConfigured()) {
      const admin = createAdminSupabaseClient();
      if (normalizedEmail) {
        const { data } = await admin
          .from('vendor_accounts')
          .select('id, vendor_name, email, contact_phone, last_login_at')
          .eq('email', normalizedEmail)
          .maybeSingle();
        if (data) return data as VendorAccountRecord;
      }
      if (phone && cleanPhone) {
        const { data } = await admin
          .from('vendor_accounts')
          .select('id, vendor_name, email, contact_phone, last_login_at')
          .eq('contact_phone', phone.trim())
          .maybeSingle();
        if (data) return data as VendorAccountRecord;
      }
    }

    return (
      inMemoryVendorAccounts.find(
        (a) =>
          (normalizedEmail && a.email === normalizedEmail) ||
          (cleanPhone && (a.contact_phone || '').replace(/\D/g, '') === cleanPhone)
      ) || null
    );
  },

  async getVendorRegistrationByContact(email?: string | null, phone?: string | null): Promise<VendorRegistration | null> {
    if (email) {
      const byEmail = await this.getVendorRegistrationByEmail(email);
      if (byEmail) return byEmail;
    }
    const cleanPhone = (phone || '').replace(/\D/g, '');
    if (!cleanPhone) return null;

    if (isSupabaseServiceConfigured()) {
      const admin = createAdminSupabaseClient();
      const { data: reg } = await admin
        .from('vendor_registrations')
        .select('*')
        .eq('contact_phone', phone!.trim())
        .maybeSingle();

      if (reg) {
        const { data: products } = await admin
          .from('vendor_products')
          .select('*')
          .eq('vendor_registration_id', reg.id)
          .order('display_order', { ascending: true });

        return {
          ...(reg as VendorRegistration),
          products: (products as VendorProduct[]) || [],
        };
      }
    }

    const found = inMemoryVendorRegistrations.find(
      (r) => r.contact_phone.replace(/\D/g, '') === cleanPhone
    );
    if (!found) return null;

    return {
      ...found,
      products: inMemoryVendorProducts
        .filter((p) => p.vendor_registration_id === found.id)
        .sort((a, b) => a.display_order - b.display_order),
    };
  },

  // ============================================================================
  // VENDOR ONBOARDING (KYC, AADHAAR, SHOP LOCATION, PRODUCTS & IMAGES)
  // ============================================================================
  async getVendorRegistrationByEmail(email: string): Promise<VendorRegistration | null> {
    const normalizedEmail = email.trim().toLowerCase();

    if (isSupabaseServiceConfigured()) {
      const admin = createAdminSupabaseClient();
      const { data: reg, error } = await admin
        .from('vendor_registrations')
        .select('*')
        .eq('email', normalizedEmail)
        .maybeSingle();

      if (!error && reg) {
        const { data: products } = await admin
          .from('vendor_products')
          .select('*')
          .eq('vendor_registration_id', reg.id)
          .order('display_order', { ascending: true });

        return {
          ...(reg as VendorRegistration),
          products: (products as VendorProduct[]) || [],
        };
      }
    }

    const found = inMemoryVendorRegistrations.find(
      (r) => r.email.toLowerCase() === normalizedEmail
    );
    if (!found) return null;

    return {
      ...found,
      products: inMemoryVendorProducts
        .filter((p) => p.vendor_registration_id === found.id)
        .sort((a, b) => a.display_order - b.display_order),
    };
  },

  async getAllVendorRegistrations(): Promise<VendorRegistration[]> {
    if (isSupabaseServiceConfigured()) {
      const admin = createAdminSupabaseClient();
      const { data: regs, error } = await admin
        .from('vendor_registrations')
        .select('*')
        .order('created_at', { ascending: false });

      if (!error && regs) {
        const { data: allProducts } = await admin
          .from('vendor_products')
          .select('*')
          .order('display_order', { ascending: true });

        const productsByReg = new Map<string, VendorProduct[]>();
        ((allProducts as VendorProduct[]) || []).forEach((p) => {
          const arr = productsByReg.get(p.vendor_registration_id) || [];
          arr.push(p);
          productsByReg.set(p.vendor_registration_id, arr);
        });

        return (regs as VendorRegistration[]).map((r) => ({
          ...r,
          products: productsByReg.get(r.id) || [],
        }));
      }
    }

    return inMemoryVendorRegistrations
      .slice()
      .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())
      .map((r) => ({
        ...r,
        products: inMemoryVendorProducts
          .filter((p) => p.vendor_registration_id === r.id)
          .sort((a, b) => a.display_order - b.display_order),
      }));
  },

  async upsertVendorRegistration(input: {
    user_id?: string | null;
    vendor_name: string;
    email: string;
    business_name: string;
    business_category: string;
    contact_phone: string;
    shop_location: string;
    city: string;
    state: string;
    pincode: string;
    gst_or_fssai?: string | null;
    business_description?: string | null;
    aadhar_number: string;
    aadhar_card_path?: string | null;
    aadhar_card_url?: string | null;
    products: Array<{
      name: string;
      category: string;
      price_paise: number;
      description?: string | null;
      image_path?: string | null;
      image_url?: string | null;
    }>;
  }): Promise<{ registration: VendorRegistration; persistedTo: 'supabase' | 'sandbox' }> {
    const normalizedEmail = input.email.trim().toLowerCase();
    const now = new Date().toISOString();

    if (isSupabaseServiceConfigured()) {
      const admin = createAdminSupabaseClient();

      const { data: existing } = await admin
        .from('vendor_registrations')
        .select('id')
        .eq('email', normalizedEmail)
        .maybeSingle();

      let resolvedUserId: string | null = null;
      if (input.user_id) {
        const { data: profileRow } = await admin
          .from('profiles')
          .select('id')
          .eq('id', input.user_id)
          .maybeSingle();
        if (profileRow?.id) {
          resolvedUserId = profileRow.id;
        }
      }

      const regPayload = {
        user_id: resolvedUserId,
        vendor_name: input.vendor_name.trim(),
        email: normalizedEmail,
        business_name: input.business_name.trim(),
        business_category: input.business_category.trim(),
        contact_phone: input.contact_phone.trim(),
        shop_location: input.shop_location.trim(),
        city: input.city.trim(),
        state: input.state.trim(),
        pincode: input.pincode.trim(),
        gst_or_fssai: input.gst_or_fssai?.trim() || null,
        business_description: input.business_description?.trim() || null,
        aadhar_number: input.aadhar_number.replace(/\s+/g, ''),
        aadhar_card_path: input.aadhar_card_path || null,
        aadhar_card_url: input.aadhar_card_url || null,
        verification_status: 'pending_review',
        updated_at: now,
      };

      let savedReg: VendorRegistration;
      if (existing?.id) {
        const { data, error } = await admin
          .from('vendor_registrations')
          .update(regPayload)
          .eq('id', existing.id)
          .select('*')
          .single();
        if (error) throw new Error(`SUPABASE_SAVE_FAILED: ${error.message}`);
        savedReg = data as VendorRegistration;
        await admin.from('vendor_products').delete().eq('vendor_registration_id', existing.id);
      } else {
        const { data, error } = await admin
          .from('vendor_registrations')
          .insert({ ...regPayload, created_at: now })
          .select('*')
          .single();
        if (error) throw new Error(`SUPABASE_SAVE_FAILED: ${error.message}`);
        savedReg = data as VendorRegistration;
      }

      let savedProducts: VendorProduct[] = [];
      if (input.products.length > 0) {
        const productRows = input.products.map((p, idx) => ({
          vendor_registration_id: savedReg.id,
          name: p.name.trim(),
          category: p.category.trim(),
          price_paise: Math.max(0, Math.round(p.price_paise)),
          description: p.description?.trim() || null,
          image_path: p.image_path || null,
          image_url: p.image_url || null,
          display_order: idx,
          created_at: now,
          updated_at: now,
        }));

        const { data: insertedProducts, error: prodError } = await admin
          .from('vendor_products')
          .insert(productRows)
          .select('*');

        if (prodError) throw new Error(`SUPABASE_PRODUCTS_SAVE_FAILED: ${prodError.message}`);
        savedProducts = (insertedProducts as VendorProduct[]) || [];
      }

      return {
        registration: {
          ...(savedReg as VendorRegistration),
          products: savedProducts,
        },
        persistedTo: 'supabase',
      };
    }

    // In-Memory Sandbox Fallback
    const existingIdx = inMemoryVendorRegistrations.findIndex(
      (r) => r.email.toLowerCase() === normalizedEmail
    );

    const regId =
      existingIdx >= 0 ? inMemoryVendorRegistrations[existingIdx].id : crypto.randomUUID();

    const registration: VendorRegistration = {
      id: regId,
      user_id: input.user_id || null,
      vendor_name: input.vendor_name.trim(),
      email: normalizedEmail,
      business_name: input.business_name.trim(),
      business_category: input.business_category.trim(),
      contact_phone: input.contact_phone.trim(),
      shop_location: input.shop_location.trim(),
      city: input.city.trim(),
      state: input.state.trim(),
      pincode: input.pincode.trim(),
      gst_or_fssai: input.gst_or_fssai?.trim() || null,
      business_description: input.business_description?.trim() || null,
      aadhar_number: input.aadhar_number.replace(/\s+/g, ''),
      aadhar_card_path: input.aadhar_card_path || null,
      aadhar_card_url: input.aadhar_card_url || null,
      verification_status: 'pending_review',
      rejection_reason: null,
      reviewed_by: null,
      reviewed_at: null,
      created_at: existingIdx >= 0 ? inMemoryVendorRegistrations[existingIdx].created_at : now,
      updated_at: now,
    };

    if (existingIdx >= 0) {
      inMemoryVendorRegistrations[existingIdx] = registration;
    } else {
      inMemoryVendorRegistrations.unshift(registration);
    }

    for (let i = inMemoryVendorProducts.length - 1; i >= 0; i--) {
      if (inMemoryVendorProducts[i].vendor_registration_id === regId) {
        inMemoryVendorProducts.splice(i, 1);
      }
    }

    const createdProducts: VendorProduct[] = input.products.map((p, idx) => ({
      id: crypto.randomUUID(),
      vendor_registration_id: regId,
      name: p.name.trim(),
      category: p.category.trim(),
      price_paise: Math.max(0, Math.round(p.price_paise)),
      description: p.description?.trim() || null,
      image_path: p.image_path || null,
      image_url: p.image_url || null,
      display_order: idx,
      created_at: now,
      updated_at: now,
    }));

    inMemoryVendorProducts.push(...createdProducts);

    return {
      registration: {
        ...registration,
        products: createdProducts,
      },
      persistedTo: 'sandbox',
    };
  },

  async decideVendorRegistration(
    registrationId: string,
    decision: 'verified' | 'rejected',
    reviewerId: string,
    reason?: string
  ): Promise<VendorRegistration> {
    const now = new Date().toISOString();

    if (isSupabaseServiceConfigured()) {
      const admin = createAdminSupabaseClient();
      const { data, error } = await admin
        .from('vendor_registrations')
        .update({
          verification_status: decision,
          reviewed_by: reviewerId,
          reviewed_at: now,
          rejection_reason: decision === 'rejected' ? reason || 'Verification declined' : null,
          updated_at: now,
        })
        .eq('id', registrationId)
        .select('*')
        .single();

      if (error || !data) {
        throw new Error(error?.message || 'VENDOR_REGISTRATION_NOT_FOUND');
      }

      const { data: products } = await admin
        .from('vendor_products')
        .select('*')
        .eq('vendor_registration_id', registrationId)
        .order('display_order', { ascending: true });

      return {
        ...(data as VendorRegistration),
        products: (products as VendorProduct[]) || [],
      };
    }

    const idx = inMemoryVendorRegistrations.findIndex((r) => r.id === registrationId);
    if (idx === -1) throw new Error('VENDOR_REGISTRATION_NOT_FOUND');

    inMemoryVendorRegistrations[idx] = {
      ...inMemoryVendorRegistrations[idx],
      verification_status: decision,
      reviewed_by: reviewerId,
      reviewed_at: now,
      rejection_reason: decision === 'rejected' ? reason || 'Verification declined' : null,
      updated_at: now,
    };

    return {
      ...inMemoryVendorRegistrations[idx],
      products: inMemoryVendorProducts.filter((p) => p.vendor_registration_id === registrationId),
    };
  },
};
