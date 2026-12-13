// src/services/dataService.ts
// Authoritative Data Access Service for Events, Applications, Bookings, and Refunds
// Supports both Supabase Database and In-Memory Demo Fallback for local sandbox testing.

import { createServerSupabaseClient } from '@/lib/supabase/server';
import { createAdminSupabaseClient } from '@/lib/supabase/admin';
import { buildGoogleMapsUrl } from '@/lib/utils';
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
  VendorVerificationStatus,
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

export interface OrganizerAccountRecord {
  id: string;
  organization_name: string;
  contact_person: string;
  email: string | null;
  contact_phone: string | null;
  primary_location: string;
  address: string;
  city: string;
  state: string;
  pincode: string;
  venue_map_url?: string | null;
  bio: string | null;
  verification_status: 'pending_review' | 'verified' | 'rejected';
  created_at: string;
  updated_at: string;
}

export interface OrganizerEventRecord extends EventItem {
  organizer_name: string;
  organizer_email: string | null;
  pincode: string;
  venue_map_url?: string | null;
  total_stalls: number;
  stall_types?: EventStallType[];
  booked_stalls?: number;
}

export interface StallPassRecord {
  id: string;
  pass_code: string;
  event_id: string;
  event_title: string;
  venue_name: string;
  city: string;
  venue_map_url?: string | null;
  starts_at: string;
  organizer_email: string | null;
  vendor_email: string;
  vendor_name: string;
  vendor_phone: string | null;
  business_name: string;
  stall_type_id: string | null;
  stall_type_name: string;
  stall_number: string | null;
  quantity: number;
  amount_paise: number;
  message: string | null;
  application_status: 'pending' | 'approved' | 'rejected';
  pass_status: 'pending_approval' | 'issued' | 'revoked';
  issued_by: string | null;
  issued_at: string | null;
  created_at: string;
  updated_at: string;
  vendor_kyc_status?: 'pending_review' | 'verified' | 'rejected' | 'not_submitted';
  vendor_shop_location?: string | null;
  vendor_category?: string | null;
  vendor_products?: Array<{ name: string; category: string; image_url: string | null }>;
}

interface SandboxVendorStore {
  vendorAccounts: VendorAccountRecord[];
  vendorRegistrations: VendorRegistration[];
  vendorProducts: VendorProduct[];
  organizerAccounts: OrganizerAccountRecord[];
  organizerEvents: OrganizerEventRecord[];
  organizerStallTypes: EventStallType[];
  stallPasses: StallPassRecord[];
  eventPosterById: Record<string, string>;
}

const globalForSandbox = globalThis as unknown as {
  __eventUpdatesSandboxStore?: SandboxVendorStore;
};

if (!globalForSandbox.__eventUpdatesSandboxStore) {
  globalForSandbox.__eventUpdatesSandboxStore = {
    vendorAccounts: [],
    vendorRegistrations: [],
    vendorProducts: [],
    organizerAccounts: [],
    organizerEvents: [],
    organizerStallTypes: [],
    stallPasses: [],
    eventPosterById: {},
  };
}
if (!globalForSandbox.__eventUpdatesSandboxStore.organizerAccounts) {
  globalForSandbox.__eventUpdatesSandboxStore.organizerAccounts = [];
}
if (!globalForSandbox.__eventUpdatesSandboxStore.organizerEvents) {
  globalForSandbox.__eventUpdatesSandboxStore.organizerEvents = [];
}
if (!globalForSandbox.__eventUpdatesSandboxStore.organizerStallTypes) {
  globalForSandbox.__eventUpdatesSandboxStore.organizerStallTypes = [];
}
if (!globalForSandbox.__eventUpdatesSandboxStore.stallPasses) {
  globalForSandbox.__eventUpdatesSandboxStore.stallPasses = [];
}
if (!globalForSandbox.__eventUpdatesSandboxStore.eventPosterById) {
  globalForSandbox.__eventUpdatesSandboxStore.eventPosterById = {};
}

const inMemoryVendorAccounts = globalForSandbox.__eventUpdatesSandboxStore.vendorAccounts;
const inMemoryVendorRegistrations = globalForSandbox.__eventUpdatesSandboxStore.vendorRegistrations;
const inMemoryVendorProducts = globalForSandbox.__eventUpdatesSandboxStore.vendorProducts;
const inMemoryOrganizerAccounts = globalForSandbox.__eventUpdatesSandboxStore.organizerAccounts;
const inMemoryOrganizerEvents = globalForSandbox.__eventUpdatesSandboxStore.organizerEvents;
const inMemoryOrganizerStallTypes = globalForSandbox.__eventUpdatesSandboxStore.organizerStallTypes;
const inMemoryStallPasses = globalForSandbox.__eventUpdatesSandboxStore.stallPasses;
const inMemoryEventPosterById = globalForSandbox.__eventUpdatesSandboxStore.eventPosterById;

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
  }): Promise<OrganizerEventRecord[]> {
    const allOrg = await this.getAllOrganizerEvents();
    const orgEvents = allOrg.filter(
      (e) => e.publication_status === 'published' && e.review_status === 'approved'
    );

    const demoPublished = inMemoryEvents
      .filter((e) => e.publication_status === 'published' && e.review_status === 'approved')
      .map((e) => ({
        ...e,
        organizer_name: 'Event.updates',
        organizer_email: null,
        pincode: '',
        total_stalls: 20,
        venue_map_url: buildGoogleMapsUrl(e.venue_name, e.address, e.city),
        stall_types: inMemoryStallTypes.filter((s) => s.event_id === e.id),
      })) as OrganizerEventRecord[];

    let events: OrganizerEventRecord[] = [...orgEvents, ...demoPublished];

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

    return events.sort((a, b) => new Date(a.starts_at).getTime() - new Date(b.starts_at).getTime());
  },

  async getEventById(eventId: string): Promise<OrganizerEventRecord | null> {
    const allOrg = await this.getAllOrganizerEvents();
    const orgMatch = allOrg.find((e) => e.id === eventId);
    if (orgMatch) return orgMatch;

    if (isSupabaseServiceConfigured()) {
      try {
        const admin = createAdminSupabaseClient();
        const { data, error } = await admin
          .from('organizer_events')
          .select('*')
          .eq('id', eventId)
          .maybeSingle();
        if (!error && data) {
          return {
            ...data,
            organizer_id: data.organizer_account_id || 'organizer',
            organizer_name: data.organizer_name || 'Event.updates',
            organizer_email: data.organizer_email || null,
            pincode: data.pincode || '',
            total_stalls: data.total_stalls || 20,
            venue_map_url:
              data.venue_map_url || buildGoogleMapsUrl(data.venue_name, data.address, data.city),
            poster_url: data.poster_url || inMemoryEventPosterById[data.id] || null,
            country: 'India',
            terms_text: null,
            submitted_at: data.created_at,
            published_at: data.updated_at,
          } as OrganizerEventRecord;
        }
      } catch {
        // fallback
      }
    }
    const memOrg = inMemoryOrganizerEvents.find((e) => e.id === eventId);
    if (memOrg) return memOrg;
    const demoEv = inMemoryEvents.find((e) => e.id === eventId);
    if (!demoEv) return null;
    return {
      ...demoEv,
      organizer_name: 'Event.updates',
      organizer_email: null,
      pincode: '',
      total_stalls: 20,
      venue_map_url: buildGoogleMapsUrl(demoEv.venue_name, demoEv.address, demoEv.city),
      poster_url: demoEv.poster_url || inMemoryEventPosterById[demoEv.id] || null,
    };
  },

  async getStallTypesForEvent(eventId: string): Promise<EventStallType[]> {
    let stalls: EventStallType[] = [];
    if (isSupabaseServiceConfigured()) {
      try {
        const admin = createAdminSupabaseClient();
        const { data, error } = await admin
          .from('organizer_stall_types')
          .select('*')
          .eq('event_id', eventId);
        if (!error && data && data.length > 0) {
          stalls = data as EventStallType[];
        }
      } catch {
        // fallback
      }
    }
    if (stalls.length === 0) {
      const memOrgStalls = inMemoryOrganizerStallTypes.filter((s) => s.event_id === eventId);
      stalls = memOrgStalls.length > 0 ? memOrgStalls : inMemoryStallTypes.filter((s) => s.event_id === eventId);
    }

    const passes = await this.getAllPasses();
    return stalls.map((stall) => {
      const allocatedFromBookings = inMemoryBookings
        .filter(
          (b) =>
            b.stall_type_id === stall.id &&
            (b.status === 'confirmed' ||
              (b.status === 'pending_payment' && new Date(b.hold_expires_at) > new Date()))
        )
        .reduce((sum, b) => sum + b.quantity, 0);

      const allocatedFromPasses = passes
        .filter(
          (p) =>
            p.stall_type_id === stall.id &&
            p.pass_status === 'issued'
        )
        .reduce((sum, p) => sum + p.quantity, 0);

      return {
        ...stall,
        available_capacity: Math.max(0, stall.total_capacity - allocatedFromBookings - allocatedFromPasses),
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
    const orgEvents = await this.getAllOrganizerEvents();
    return [...orgEvents, ...inMemoryEvents];
  },

  async decideAdminEvent(eventId: string, decision: 'approved' | 'rejected', reason?: string): Promise<EventItem> {
    if (isSupabaseServiceConfigured()) {
      try {
        const admin = createAdminSupabaseClient();
        const now = new Date().toISOString();
        const { data, error } = await admin
          .from('organizer_events')
          .update({
            review_status: decision,
            publication_status: decision === 'approved' ? 'published' : 'unpublished',
            rejection_reason: decision === 'rejected' ? reason || null : null,
            updated_at: now,
          })
          .eq('id', eventId)
          .select('*')
          .maybeSingle();
        if (!error && data) {
          return {
            ...data,
            organizer_id: data.organizer_account_id || 'organizer',
            country: 'India',
            terms_text: null,
            submitted_at: data.created_at,
            published_at: data.updated_at,
          } as EventItem;
        }
      } catch {
        // fallback
      }
    }

    const orgEvent = inMemoryOrganizerEvents.find((e) => e.id === eventId);
    if (orgEvent) {
      orgEvent.review_status = decision;
      if (decision === 'approved') {
        orgEvent.publication_status = 'published';
        orgEvent.published_at = new Date().toISOString();
      } else {
        orgEvent.rejection_reason = reason || null;
      }
      orgEvent.updated_at = new Date().toISOString();
      return orgEvent;
    }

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
        .select('id, verification_status')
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
        verification_status: existing?.verification_status === 'verified' ? 'verified' : 'pending_review',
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

  async adminUpsertVendor(input: {
    id?: string;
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
    aadhar_number?: string;
    aadhar_card_url?: string | null;
    verification_status?: VendorVerificationStatus;
  }): Promise<VendorRegistration> {
    const normalizedEmail = input.email.trim().toLowerCase();
    const now = new Date().toISOString();
    const status: VendorVerificationStatus = input.verification_status || 'verified';

    if (isSupabaseServiceConfigured()) {
      const admin = createAdminSupabaseClient();
      const payload = {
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
        aadhar_number: (input.aadhar_number || 'ADMIN_ADDED').replace(/\s+/g, ''),
        aadhar_card_url: input.aadhar_card_url || null,
        verification_status: status,
        updated_at: now,
      };

      if (input.id) {
        const { data, error } = await admin
          .from('vendor_registrations')
          .update(payload)
          .eq('id', input.id)
          .select('*')
          .single();
        if (error || !data) throw new Error(error?.message || 'VENDOR_UPDATE_FAILED');
        const { data: products } = await admin
          .from('vendor_products')
          .select('*')
          .eq('vendor_registration_id', data.id)
          .order('display_order', { ascending: true });
        return { ...(data as VendorRegistration), products: (products as VendorProduct[]) || [] };
      }

      const { data: existing } = await admin
        .from('vendor_registrations')
        .select('id')
        .eq('email', normalizedEmail)
        .maybeSingle();

      const { data, error } = existing?.id
        ? await admin
            .from('vendor_registrations')
            .update(payload)
            .eq('id', existing.id)
            .select('*')
            .single()
        : await admin
            .from('vendor_registrations')
            .insert({ ...payload, created_at: now })
            .select('*')
            .single();

      if (error || !data) throw new Error(error?.message || 'VENDOR_SAVE_FAILED');
      return { ...(data as VendorRegistration), products: [] };
    }

    const idx = input.id
      ? inMemoryVendorRegistrations.findIndex((r) => r.id === input.id)
      : inMemoryVendorRegistrations.findIndex((r) => r.email.toLowerCase() === normalizedEmail);

    const existing = idx >= 0 ? inMemoryVendorRegistrations[idx] : null;
    const reg: VendorRegistration = {
      id: existing?.id || crypto.randomUUID(),
      user_id: existing?.user_id || null,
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
      aadhar_number: (input.aadhar_number || existing?.aadhar_number || 'ADMIN_ADDED').replace(/\s+/g, ''),
      aadhar_card_path: existing?.aadhar_card_path || null,
      aadhar_card_url: input.aadhar_card_url ?? existing?.aadhar_card_url ?? null,
      verification_status: status,
      rejection_reason: null,
      reviewed_by: existing?.reviewed_by || null,
      reviewed_at: existing?.reviewed_at || now,
      created_at: existing?.created_at || now,
      updated_at: now,
    };

    if (idx >= 0) inMemoryVendorRegistrations[idx] = reg;
    else inMemoryVendorRegistrations.unshift(reg);

    return {
      ...reg,
      products: inMemoryVendorProducts.filter((p) => p.vendor_registration_id === reg.id),
    };
  },

  // ============================================================================
  // ORGANIZER ACCOUNTS, EVENTS (LOCATION & STALLS) & INTERCONNECTED PASSES
  // ============================================================================

  async upsertOrganizerAccountLogin(input: {
    organization_name: string;
    contact_person: string;
    email?: string | null;
    contact_phone?: string | null;
  }): Promise<OrganizerAccountRecord> {
    const normalizedEmail = input.email ? input.email.trim().toLowerCase() : null;
    const normalizedPhone = input.contact_phone ? input.contact_phone.trim() : null;
    const now = new Date().toISOString();

    if (isSupabaseServiceConfigured() && normalizedEmail) {
      try {
        const admin = createAdminSupabaseClient();
        const { data: existing, error: selErr } = await admin
          .from('organizer_accounts')
          .select('*')
          .eq('email', normalizedEmail)
          .maybeSingle();

        if (!selErr && existing) {
          const { data: updated } = await admin
            .from('organizer_accounts')
            .update({
              contact_person: input.contact_person || existing.contact_person,
              contact_phone: normalizedPhone || existing.contact_phone,
              updated_at: now,
            })
            .eq('id', existing.id)
            .select('*')
            .single();
          if (updated) return updated as OrganizerAccountRecord;
        } else if (!selErr) {
          const { data: inserted } = await admin
            .from('organizer_accounts')
            .insert({
              organization_name: input.organization_name || `${input.contact_person} Events`,
              contact_person: input.contact_person,
              email: normalizedEmail,
              contact_phone: normalizedPhone,
              city: 'Chennai',
              state: 'Tamil Nadu',
              verification_status: 'verified',
              created_at: now,
              updated_at: now,
            })
            .select('*')
            .single();
          if (inserted) return inserted as OrganizerAccountRecord;
        }
      } catch {
        // Fallback to in-memory
      }
    }

    const idx = inMemoryOrganizerAccounts.findIndex(
      (a) =>
        (normalizedEmail && a.email === normalizedEmail) ||
        (normalizedPhone && a.contact_phone === normalizedPhone)
    );
    if (idx !== -1) {
      inMemoryOrganizerAccounts[idx] = {
        ...inMemoryOrganizerAccounts[idx],
        contact_person: input.contact_person || inMemoryOrganizerAccounts[idx].contact_person,
        contact_phone: normalizedPhone || inMemoryOrganizerAccounts[idx].contact_phone,
        updated_at: now,
      };
      return inMemoryOrganizerAccounts[idx];
    }

    const record: OrganizerAccountRecord = {
      id: crypto.randomUUID(),
      organization_name: input.organization_name || `${input.contact_person} Events`,
      contact_person: input.contact_person,
      email: normalizedEmail,
      contact_phone: normalizedPhone,
      primary_location: '',
      address: '',
      city: 'Chennai',
      state: 'Tamil Nadu',
      pincode: '',
      bio: null,
      verification_status: 'verified',
      created_at: now,
      updated_at: now,
    };
    inMemoryOrganizerAccounts.push(record);
    return record;
  },

  async getOrganizerAccountByContact(
    email?: string | null,
    phone?: string | null
  ): Promise<OrganizerAccountRecord | null> {
    const normalizedEmail = email ? email.trim().toLowerCase() : null;
    const normalizedPhone = phone ? phone.trim() : null;

    if (isSupabaseServiceConfigured()) {
      try {
        const admin = createAdminSupabaseClient();
        if (normalizedEmail) {
          const { data, error } = await admin
            .from('organizer_accounts')
            .select('*')
            .eq('email', normalizedEmail)
            .maybeSingle();
          if (!error && data) return data as OrganizerAccountRecord;
        }
        if (normalizedPhone) {
          const { data, error } = await admin
            .from('organizer_accounts')
            .select('*')
            .eq('contact_phone', normalizedPhone)
            .maybeSingle();
          if (!error && data) return data as OrganizerAccountRecord;
        }
      } catch {
        // fallback
      }
    }

    return (
      inMemoryOrganizerAccounts.find(
        (a) =>
          (normalizedEmail && a.email === normalizedEmail) ||
          (normalizedPhone && a.contact_phone === normalizedPhone)
      ) || null
    );
  },

  async updateOrganizerProfile(input: {
    email: string;
    organization_name: string;
    contact_person: string;
    contact_phone: string;
    primary_location: string;
    address: string;
    city: string;
    state: string;
    pincode: string;
    venue_map_url?: string | null;
    bio?: string | null;
  }): Promise<{ profile: OrganizerAccountRecord; persistedTo: 'supabase' | 'sandbox' }> {
    const normalizedEmail = input.email.trim().toLowerCase();
    const now = new Date().toISOString();
    const resolvedMapUrl = buildGoogleMapsUrl(
      input.primary_location,
      input.address,
      input.city,
      input.venue_map_url
    );

    if (isSupabaseServiceConfigured()) {
      try {
        const admin = createAdminSupabaseClient();
        const { data: existing, error: selErr } = await admin
          .from('organizer_accounts')
          .select('id')
          .eq('email', normalizedEmail)
          .maybeSingle();

        if (!selErr) {
          const basePayload = {
            organization_name: input.organization_name.trim(),
            contact_person: input.contact_person.trim(),
            email: normalizedEmail,
            contact_phone: input.contact_phone.trim(),
            primary_location: input.primary_location.trim(),
            address: input.address.trim(),
            city: input.city.trim(),
            state: input.state.trim(),
            pincode: input.pincode.trim(),
            bio: input.bio?.trim() || null,
            updated_at: now,
          };

          const withMapPayload = { ...basePayload, venue_map_url: resolvedMapUrl };

          if (existing?.id) {
            let { data, error } = await admin
              .from('organizer_accounts')
              .update(withMapPayload)
              .eq('id', existing.id)
              .select('*')
              .single();
            if (error) {
              const retry = await admin
                .from('organizer_accounts')
                .update(basePayload)
                .eq('id', existing.id)
                .select('*')
                .single();
              data = retry.data;
              error = retry.error;
            }
            if (!error && data) {
              return {
                profile: { ...(data as OrganizerAccountRecord), venue_map_url: data.venue_map_url || resolvedMapUrl },
                persistedTo: 'supabase',
              };
            }
          } else {
            let { data, error } = await admin
              .from('organizer_accounts')
              .insert({ ...withMapPayload, verification_status: 'verified', created_at: now })
              .select('*')
              .single();
            if (error) {
              const retry = await admin
                .from('organizer_accounts')
                .insert({ ...basePayload, verification_status: 'verified', created_at: now })
                .select('*')
                .single();
              data = retry.data;
              error = retry.error;
            }
            if (!error && data) {
              return {
                profile: { ...(data as OrganizerAccountRecord), venue_map_url: data.venue_map_url || resolvedMapUrl },
                persistedTo: 'supabase',
              };
            }
          }
        }
      } catch {
        // fallback to in-memory
      }
    }

    const idx = inMemoryOrganizerAccounts.findIndex((a) => a.email === normalizedEmail);
    const record: OrganizerAccountRecord = {
      id: idx !== -1 ? inMemoryOrganizerAccounts[idx].id : crypto.randomUUID(),
      organization_name: input.organization_name.trim(),
      contact_person: input.contact_person.trim(),
      email: normalizedEmail,
      contact_phone: input.contact_phone.trim(),
      primary_location: input.primary_location.trim(),
      address: input.address.trim(),
      city: input.city.trim(),
      state: input.state.trim(),
      pincode: input.pincode.trim(),
      venue_map_url: resolvedMapUrl,
      bio: input.bio?.trim() || null,
      verification_status: 'verified',
      created_at: idx !== -1 ? inMemoryOrganizerAccounts[idx].created_at : now,
      updated_at: now,
    };
    if (idx !== -1) inMemoryOrganizerAccounts[idx] = record;
    else inMemoryOrganizerAccounts.push(record);
    return { profile: record, persistedTo: 'sandbox' };
  },

  async getAllOrganizerAccounts(): Promise<OrganizerAccountRecord[]> {
    if (isSupabaseServiceConfigured()) {
      try {
        const admin = createAdminSupabaseClient();
        const { data, error } = await admin
          .from('organizer_accounts')
          .select('*')
          .order('created_at', { ascending: false });
        if (!error && data) return data as OrganizerAccountRecord[];
      } catch {
        // fallback
      }
    }
    return [...inMemoryOrganizerAccounts];
  },

  async adminUpsertOrganizer(input: {
    id?: string;
    organization_name: string;
    contact_person: string;
    email: string;
    contact_phone?: string | null;
    primary_location: string;
    address: string;
    city: string;
    state: string;
    pincode?: string;
    venue_map_url?: string | null;
    bio?: string | null;
    verification_status?: 'pending_review' | 'verified' | 'rejected';
  }): Promise<OrganizerAccountRecord> {
    const normalizedEmail = input.email.trim().toLowerCase();
    const now = new Date().toISOString();
    const status = input.verification_status || 'verified';
    const resolvedMapUrl = buildGoogleMapsUrl(
      input.primary_location || input.organization_name,
      input.address,
      input.city,
      input.venue_map_url
    );

    if (isSupabaseServiceConfigured()) {
      try {
        const admin = createAdminSupabaseClient();
        const basePayload = {
          organization_name: input.organization_name.trim(),
          contact_person: input.contact_person.trim(),
          email: normalizedEmail,
          contact_phone: input.contact_phone?.trim() || null,
          primary_location: input.primary_location.trim(),
          address: input.address.trim(),
          city: input.city.trim(),
          state: input.state.trim(),
          pincode: (input.pincode || '').trim(),
          bio: input.bio?.trim() || null,
          verification_status: status,
          updated_at: now,
        };
        const withMapPayload = { ...basePayload, venue_map_url: resolvedMapUrl };

        const existingId = input.id
          ? input.id
          : (
              await admin
                .from('organizer_accounts')
                .select('id')
                .eq('email', normalizedEmail)
                .maybeSingle()
            ).data?.id;

        if (existingId) {
          let { data, error } = await admin
            .from('organizer_accounts')
            .update(withMapPayload)
            .eq('id', existingId)
            .select('*')
            .single();
          if (error) {
            const retry = await admin
              .from('organizer_accounts')
              .update(basePayload)
              .eq('id', existingId)
              .select('*')
              .single();
            data = retry.data;
            error = retry.error;
          }
          if (!error && data) {
            return {
              ...(data as OrganizerAccountRecord),
              venue_map_url: data.venue_map_url || resolvedMapUrl,
            };
          }
        } else {
          let { data, error } = await admin
            .from('organizer_accounts')
            .insert({ ...withMapPayload, created_at: now })
            .select('*')
            .single();
          if (error) {
            const retry = await admin
              .from('organizer_accounts')
              .insert({ ...basePayload, created_at: now })
              .select('*')
              .single();
            data = retry.data;
            error = retry.error;
          }
          if (!error && data) {
            return {
              ...(data as OrganizerAccountRecord),
              venue_map_url: data.venue_map_url || resolvedMapUrl,
            };
          }
        }
      } catch {
        // fallback
      }
    }

    const idx = input.id
      ? inMemoryOrganizerAccounts.findIndex((a) => a.id === input.id)
      : inMemoryOrganizerAccounts.findIndex((a) => a.email?.toLowerCase() === normalizedEmail);
    const existing = idx >= 0 ? inMemoryOrganizerAccounts[idx] : null;
    const record: OrganizerAccountRecord = {
      id: existing?.id || crypto.randomUUID(),
      organization_name: input.organization_name.trim(),
      contact_person: input.contact_person.trim(),
      email: normalizedEmail,
      contact_phone: input.contact_phone?.trim() || null,
      primary_location: input.primary_location.trim(),
      address: input.address.trim(),
      city: input.city.trim(),
      state: input.state.trim(),
      pincode: (input.pincode || '').trim(),
      venue_map_url: resolvedMapUrl,
      bio: input.bio?.trim() || null,
      verification_status: status,
      created_at: existing?.created_at || now,
      updated_at: now,
    };
    if (idx >= 0) inMemoryOrganizerAccounts[idx] = record;
    else inMemoryOrganizerAccounts.unshift(record);
    return record;
  },

  async decideOrganizerAccount(
    organizerId: string,
    decision: 'verified' | 'rejected'
  ): Promise<OrganizerAccountRecord> {
    const now = new Date().toISOString();
    if (isSupabaseServiceConfigured()) {
      try {
        const admin = createAdminSupabaseClient();
        const { data, error } = await admin
          .from('organizer_accounts')
          .update({ verification_status: decision, updated_at: now })
          .eq('id', organizerId)
          .select('*')
          .single();
        if (!error && data) return data as OrganizerAccountRecord;
      } catch {
        // fallback
      }
    }
    const idx = inMemoryOrganizerAccounts.findIndex((o) => o.id === organizerId);
    if (idx === -1) throw new Error('ORGANIZER_NOT_FOUND');
    inMemoryOrganizerAccounts[idx] = {
      ...inMemoryOrganizerAccounts[idx],
      verification_status: decision,
      updated_at: now,
    };
    return inMemoryOrganizerAccounts[idx];
  },

  async createOrganizerEvent(input: {
    organizer_account_id?: string | null;
    organizer_name: string;
    organizer_email: string;
    title: string;
    description: string;
    event_category: string;
    venue_name: string;
    address: string;
    city: string;
    state: string;
    pincode: string;
    venue_map_url?: string | null;
    poster_url?: string | null;
    autoApprove?: boolean;
    starts_at: string;
    ends_at: string;
    expected_footfall?: number;
    total_stalls: number;
    stall_types: Array<{
      name: string;
      description?: string;
      vendor_category: string;
      price_paise: number;
      total_capacity: number;
    }>;
  }): Promise<{ event: OrganizerEventRecord; persistedTo: 'supabase' | 'sandbox' }> {
    const now = new Date().toISOString();
    const totalStalls =
      input.total_stalls > 0
        ? input.total_stalls
        : input.stall_types.reduce((sum, s) => sum + Math.max(1, s.total_capacity), 0);
    const resolvedMapUrl = buildGoogleMapsUrl(
      input.venue_name,
      input.address,
      input.city,
      input.venue_map_url
    );
    const resolvedPosterUrl = input.poster_url?.trim() || null;
    const reviewStatus = input.autoApprove ? 'approved' : 'pending_review';
    const publicationStatus = input.autoApprove ? 'published' : 'unpublished';

    if (isSupabaseServiceConfigured()) {
      try {
        const admin = createAdminSupabaseClient();
        const baseInsert = {
          organizer_account_id: input.organizer_account_id || null,
          organizer_name: input.organizer_name.trim(),
          organizer_email: input.organizer_email.trim().toLowerCase(),
          title: input.title.trim(),
          description: input.description.trim(),
          event_category: input.event_category.trim(),
          venue_name: input.venue_name.trim(),
          address: input.address.trim(),
          city: input.city.trim(),
          state: input.state.trim(),
          pincode: input.pincode.trim(),
          starts_at: input.starts_at,
          ends_at: input.ends_at,
          expected_footfall: input.expected_footfall || 2000,
          total_stalls: totalStalls,
          review_status: reviewStatus,
          publication_status: publicationStatus,
          created_at: now,
          updated_at: now,
        };

        let { data: eventRow, error: evErr } = await admin
          .from('organizer_events')
          .insert({
            ...baseInsert,
            venue_map_url: resolvedMapUrl,
            ...(resolvedPosterUrl ? { poster_url: resolvedPosterUrl } : {}),
          })
          .select('*')
          .single();

        if (evErr) {
          const retryWithMap = await admin
            .from('organizer_events')
            .insert({ ...baseInsert, venue_map_url: resolvedMapUrl })
            .select('*')
            .single();
          eventRow = retryWithMap.data;
          evErr = retryWithMap.error;
        }

        if (evErr) {
          const retry = await admin
            .from('organizer_events')
            .insert(baseInsert)
            .select('*')
            .single();
          eventRow = retry.data;
          evErr = retry.error;
        }

        if (!evErr && eventRow) {
          if (resolvedPosterUrl) {
            inMemoryEventPosterById[eventRow.id] = resolvedPosterUrl;
          }
          let insertedStalls: EventStallType[] = [];
          if (input.stall_types.length > 0) {
            const stallPayload = input.stall_types.map((st) => ({
              event_id: eventRow.id,
              name: st.name.trim(),
              description: st.description?.trim() || null,
              vendor_category: st.vendor_category.trim() || 'All Categories',
              price_paise: Math.max(0, Math.round(st.price_paise)),
              currency: 'INR',
              total_capacity: Math.max(1, st.total_capacity),
              created_at: now,
              updated_at: now,
            }));
            const { data: stRows } = await admin
              .from('organizer_stall_types')
              .insert(stallPayload)
              .select('*');
            insertedStalls = (stRows as EventStallType[]) || [];
          }

          return {
            event: {
              ...eventRow,
              venue_map_url: eventRow.venue_map_url || resolvedMapUrl,
              poster_url: eventRow.poster_url || resolvedPosterUrl,
              organizer_id: eventRow.organizer_account_id || 'organizer',
              country: 'India',
              terms_text: null,
              submitted_at: now,
              published_at: input.autoApprove ? now : null,
              stall_types: insertedStalls,
            } as OrganizerEventRecord,
            persistedTo: 'supabase',
          };
        }
      } catch {
        // fallback to in-memory
      }
    }

    const eventId = crypto.randomUUID();
    if (resolvedPosterUrl) {
      inMemoryEventPosterById[eventId] = resolvedPosterUrl;
    }
    const stallRows: EventStallType[] = input.stall_types.map((st) => ({
      id: crypto.randomUUID(),
      event_id: eventId,
      name: st.name.trim(),
      description: st.description?.trim() || null,
      vendor_category: st.vendor_category.trim() || 'All Categories',
      price_paise: Math.max(0, Math.round(st.price_paise)),
      currency: 'INR',
      total_capacity: Math.max(1, st.total_capacity),
      created_at: now,
      updated_at: now,
    }));
    inMemoryOrganizerStallTypes.push(...stallRows);

    const record: OrganizerEventRecord = {
      id: eventId,
      organizer_id: input.organizer_account_id || 'organizer',
      organizer_name: input.organizer_name.trim(),
      organizer_email: input.organizer_email.trim().toLowerCase(),
      title: input.title.trim(),
      description: input.description.trim(),
      event_category: input.event_category.trim(),
      venue_name: input.venue_name.trim(),
      address: input.address.trim(),
      city: input.city.trim(),
      state: input.state.trim(),
      pincode: input.pincode.trim(),
      venue_map_url: resolvedMapUrl,
      poster_url: resolvedPosterUrl,
      country: 'India',
      starts_at: input.starts_at,
      ends_at: input.ends_at,
      expected_footfall: input.expected_footfall || 2000,
      total_stalls: totalStalls,
      terms_text: null,
      review_status: reviewStatus,
      publication_status: publicationStatus,
      rejection_reason: null,
      submitted_at: now,
      published_at: input.autoApprove ? now : null,
      created_at: now,
      updated_at: now,
      stall_types: stallRows,
    };
    inMemoryOrganizerEvents.unshift(record);
    return { event: record, persistedTo: 'sandbox' };
  },

  async updateAdminEvent(
    eventId: string,
    input: {
      title?: string;
      description?: string;
      event_category?: string;
      venue_name?: string;
      address?: string;
      city?: string;
      state?: string;
      pincode?: string;
      venue_map_url?: string | null;
      poster_url?: string | null;
      starts_at?: string;
      ends_at?: string;
      total_stalls?: number;
      review_status?: 'pending_review' | 'approved' | 'rejected';
    }
  ): Promise<OrganizerEventRecord> {
    const now = new Date().toISOString();
    const resolvedPosterUrl =
      input.poster_url !== undefined ? input.poster_url?.trim() || null : undefined;
    if (resolvedPosterUrl) {
      inMemoryEventPosterById[eventId] = resolvedPosterUrl;
    }

    const statusFields = input.review_status
      ? {
          review_status: input.review_status,
          publication_status:
            input.review_status === 'approved' ? ('published' as const) : ('unpublished' as const),
        }
      : {};

    const resolvedMapUrl =
      input.venue_name && input.city
        ? buildGoogleMapsUrl(
            input.venue_name,
            input.address || '',
            input.city,
            input.venue_map_url
          )
        : input.venue_map_url;

    if (isSupabaseServiceConfigured()) {
      try {
        const admin = createAdminSupabaseClient();
        const baseUpdate: Record<string, unknown> = {
          ...(input.title !== undefined ? { title: input.title.trim() } : {}),
          ...(input.description !== undefined ? { description: input.description.trim() } : {}),
          ...(input.event_category !== undefined
            ? { event_category: input.event_category.trim() }
            : {}),
          ...(input.venue_name !== undefined ? { venue_name: input.venue_name.trim() } : {}),
          ...(input.address !== undefined ? { address: input.address.trim() } : {}),
          ...(input.city !== undefined ? { city: input.city.trim() } : {}),
          ...(input.state !== undefined ? { state: input.state.trim() } : {}),
          ...(input.pincode !== undefined ? { pincode: input.pincode.trim() } : {}),
          ...(input.starts_at !== undefined ? { starts_at: input.starts_at } : {}),
          ...(input.ends_at !== undefined ? { ends_at: input.ends_at } : {}),
          ...(input.total_stalls !== undefined
            ? { total_stalls: Math.max(1, Number(input.total_stalls)) }
            : {}),
          ...statusFields,
          updated_at: now,
        };

        let { data, error } = await admin
          .from('organizer_events')
          .update({
            ...baseUpdate,
            ...(resolvedMapUrl !== undefined ? { venue_map_url: resolvedMapUrl } : {}),
            ...(resolvedPosterUrl !== undefined ? { poster_url: resolvedPosterUrl } : {}),
          })
          .eq('id', eventId)
          .select('*')
          .maybeSingle();

        if (error) {
          const retryWithMap = await admin
            .from('organizer_events')
            .update({
              ...baseUpdate,
              ...(resolvedMapUrl !== undefined ? { venue_map_url: resolvedMapUrl } : {}),
            })
            .eq('id', eventId)
            .select('*')
            .maybeSingle();
          data = retryWithMap.data;
          error = retryWithMap.error;
        }

        if (error) {
          const retryBase = await admin
            .from('organizer_events')
            .update(baseUpdate)
            .eq('id', eventId)
            .select('*')
            .maybeSingle();
          data = retryBase.data;
          error = retryBase.error;
        }

        if (!error && data) {
          return {
            ...data,
            venue_map_url:
              data.venue_map_url ||
              buildGoogleMapsUrl(data.venue_name, data.address, data.city, resolvedMapUrl),
            poster_url: data.poster_url || inMemoryEventPosterById[data.id] || resolvedPosterUrl || null,
            organizer_id: data.organizer_account_id || 'organizer',
            country: 'India',
            terms_text: null,
            submitted_at: data.created_at,
            published_at: data.publication_status === 'published' ? data.updated_at : null,
          } as OrganizerEventRecord;
        }
      } catch {
        // fallback
      }
    }

    const idx = inMemoryOrganizerEvents.findIndex((e) => e.id === eventId);
    if (idx === -1) throw new Error('EVENT_NOT_FOUND');
    const current = inMemoryOrganizerEvents[idx];
    const updated: OrganizerEventRecord = {
      ...current,
      ...(input.title !== undefined ? { title: input.title.trim() } : {}),
      ...(input.description !== undefined ? { description: input.description.trim() } : {}),
      ...(input.event_category !== undefined
        ? { event_category: input.event_category.trim() }
        : {}),
      ...(input.venue_name !== undefined ? { venue_name: input.venue_name.trim() } : {}),
      ...(input.address !== undefined ? { address: input.address.trim() } : {}),
      ...(input.city !== undefined ? { city: input.city.trim() } : {}),
      ...(input.state !== undefined ? { state: input.state.trim() } : {}),
      ...(input.pincode !== undefined ? { pincode: input.pincode.trim() } : {}),
      ...(resolvedMapUrl !== undefined ? { venue_map_url: resolvedMapUrl } : {}),
      ...(resolvedPosterUrl !== undefined ? { poster_url: resolvedPosterUrl } : {}),
      ...(input.starts_at !== undefined ? { starts_at: input.starts_at } : {}),
      ...(input.ends_at !== undefined ? { ends_at: input.ends_at } : {}),
      ...(input.total_stalls !== undefined
        ? { total_stalls: Math.max(1, Number(input.total_stalls)) }
        : {}),
      ...statusFields,
      updated_at: now,
    };
    inMemoryOrganizerEvents[idx] = updated;
    return updated;
  },

  async getOrganizerEvents(organizerEmail?: string | null): Promise<OrganizerEventRecord[]> {
    const normalized = organizerEmail ? organizerEmail.trim().toLowerCase() : null;
    const all = await this.getAllOrganizerEvents();
    if (!normalized) return all;
    return all.filter((e) => e.organizer_email?.toLowerCase() === normalized);
  },

  async getAllOrganizerEvents(): Promise<OrganizerEventRecord[]> {
    const [passes, organizers] = await Promise.all([
      this.getRawPasses(),
      this.getAllOrganizerAccounts(),
    ]);
    const orgMapByEmail = new Map(
      organizers
        .filter((o) => o.email)
        .map((o) => [o.email!.toLowerCase(), o.venue_map_url || buildGoogleMapsUrl(o.primary_location, o.address, o.city)])
    );

    if (isSupabaseServiceConfigured()) {
      try {
        const admin = createAdminSupabaseClient();
        const { data: evRows, error } = await admin
          .from('organizer_events')
          .select('*')
          .order('created_at', { ascending: false });
        if (!error && evRows) {
          const { data: stRows } = await admin.from('organizer_stall_types').select('*');
          const stallsByEvent = new Map<string, EventStallType[]>();
          for (const st of (stRows as EventStallType[]) || []) {
            const arr = stallsByEvent.get(st.event_id) || [];
            arr.push(st);
            stallsByEvent.set(st.event_id, arr);
          }

          return evRows.map((row) => {
            const booked = passes
              .filter((p) => p.event_id === row.id && p.pass_status === 'issued')
              .reduce((sum, p) => sum + p.quantity, 0);
            const fallbackOrgMap = row.organizer_email
              ? orgMapByEmail.get(String(row.organizer_email).toLowerCase())
              : null;
            return {
              ...row,
              venue_map_url:
                row.venue_map_url ||
                fallbackOrgMap ||
                buildGoogleMapsUrl(row.venue_name, row.address, row.city),
              poster_url: row.poster_url || inMemoryEventPosterById[row.id] || null,
              organizer_id: row.organizer_account_id || 'organizer',
              country: 'India',
              terms_text: null,
              submitted_at: row.created_at,
              published_at: row.publication_status === 'published' ? row.updated_at : null,
              stall_types: stallsByEvent.get(row.id) || [],
              booked_stalls: booked,
            } as OrganizerEventRecord;
          });
        }
      } catch {
        // fallback
      }
    }

    return inMemoryOrganizerEvents.map((ev) => {
      const fallbackOrgMap = ev.organizer_email
        ? orgMapByEmail.get(ev.organizer_email.toLowerCase())
        : null;
      return {
        ...ev,
        venue_map_url:
          ev.venue_map_url ||
          fallbackOrgMap ||
          buildGoogleMapsUrl(ev.venue_name, ev.address, ev.city),
        poster_url: ev.poster_url || inMemoryEventPosterById[ev.id] || null,
        stall_types: inMemoryOrganizerStallTypes.filter((s) => s.event_id === ev.id),
        booked_stalls: passes
          .filter((p) => p.event_id === ev.id && p.pass_status === 'issued')
          .reduce((sum, p) => sum + p.quantity, 0),
      };
    });
  },

  async submitStallApplication(input: {
    event_id: string;
    stall_type_id?: string | null;
    vendor_email: string;
    vendor_name: string;
    vendor_phone?: string | null;
    business_name: string;
    quantity: number;
    message?: string | null;
  }): Promise<StallPassRecord> {
    const now = new Date().toISOString();
    const event = await this.getEventById(input.event_id);
    if (!event) throw new Error('EVENT_NOT_FOUND');

    const stalls = await this.getStallTypesForEvent(input.event_id);
    const stall = (input.stall_type_id
      ? stalls.find((s) => s.id === input.stall_type_id)
      : undefined) || stalls[0] || null;

    const orgEv = event as Partial<OrganizerEventRecord>;
    const allPasses = await this.getAllPasses();
    const bookedQty = allPasses
      .filter((p) => p.event_id === event.id && p.pass_status === 'issued')
      .reduce((sum, p) => sum + p.quantity, 0);
    const qty = Math.max(1, input.quantity);
    const totalStalls = orgEv.total_stalls || 20;
    if (totalStalls - bookedQty < qty) {
      throw new Error(`Only ${Math.max(0, totalStalls - bookedQty)} stall(s) remaining on ${event.title}.`);
    }

    const passCode = `EU-${Math.random().toString(36).slice(2, 8).toUpperCase()}`;
    const stallTypeId = stall?.id || null;
    const stallTypeName = stall?.name || 'Standard Event Stall';
    const amountPaise = stall ? stall.price_paise * qty : 0;
    const resolvedMapUrl =
      orgEv.venue_map_url || buildGoogleMapsUrl(event.venue_name, event.address, event.city);

    if (isSupabaseServiceConfigured()) {
      try {
        const admin = createAdminSupabaseClient();
        const baseInsert = {
          pass_code: passCode,
          event_id: event.id,
          event_title: event.title,
          venue_name: event.venue_name,
          city: event.city,
          starts_at: event.starts_at,
          organizer_email: orgEv.organizer_email || null,
          vendor_email: input.vendor_email.trim().toLowerCase(),
          vendor_name: input.vendor_name.trim(),
          vendor_phone: input.vendor_phone || null,
          business_name: input.business_name.trim(),
          stall_type_id: stallTypeId,
          stall_type_name: stallTypeName,
          stall_number: null,
          quantity: qty,
          amount_paise: amountPaise,
          message: input.message || null,
          application_status: 'pending',
          pass_status: 'pending_approval',
          created_at: now,
          updated_at: now,
        };
        let { data, error } = await admin
          .from('stall_passes')
          .insert({ ...baseInsert, venue_map_url: resolvedMapUrl })
          .select('*')
          .single();
        if (error) {
          const retry = await admin
            .from('stall_passes')
            .insert(baseInsert)
            .select('*')
            .single();
          data = retry.data;
          error = retry.error;
        }
        if (!error && data) {
          return { ...(data as StallPassRecord), venue_map_url: data.venue_map_url || resolvedMapUrl };
        }
      } catch {
        // fallback
      }
    }

    const record: StallPassRecord = {
      id: crypto.randomUUID(),
      pass_code: passCode,
      event_id: event.id,
      event_title: event.title,
      venue_name: event.venue_name,
      city: event.city,
      venue_map_url: resolvedMapUrl,
      starts_at: event.starts_at,
      organizer_email: orgEv.organizer_email || null,
      vendor_email: input.vendor_email.trim().toLowerCase(),
      vendor_name: input.vendor_name.trim(),
      vendor_phone: input.vendor_phone || null,
      business_name: input.business_name.trim(),
      stall_type_id: stallTypeId,
      stall_type_name: stallTypeName,
      stall_number: null,
      quantity: qty,
      amount_paise: amountPaise,
      message: input.message || null,
      application_status: 'pending',
      pass_status: 'pending_approval',
      issued_by: null,
      issued_at: null,
      created_at: now,
      updated_at: now,
    };
    inMemoryStallPasses.unshift(record);
    return record;
  },

  async getRawPasses(): Promise<StallPassRecord[]> {
    let passes: StallPassRecord[] = [...inMemoryStallPasses];

    if (isSupabaseServiceConfigured()) {
      try {
        const admin = createAdminSupabaseClient();
        const { data, error } = await admin
          .from('stall_passes')
          .select('*')
          .order('created_at', { ascending: false });
        if (!error && data) {
          passes = data as StallPassRecord[];
        }
      } catch {
        // fallback
      }
    }

    return passes;
  },

  async getAllPasses(): Promise<StallPassRecord[]> {
    const [passes, vendorRegs, organizers] = await Promise.all([
      this.getRawPasses(),
      this.getAllVendorRegistrations(),
      this.getAllOrganizerAccounts(),
    ]);

    const regByEmail = new Map(vendorRegs.map((r) => [r.email.toLowerCase(), r]));
    const orgMapByEmail = new Map(
      organizers
        .filter((o) => o.email)
        .map((o) => [
          o.email!.toLowerCase(),
          o.venue_map_url || buildGoogleMapsUrl(o.primary_location, o.address, o.city),
        ])
    );

    const eventMapById = new Map<string, string>();
    if (isSupabaseServiceConfigured()) {
      try {
        const admin = createAdminSupabaseClient();
        const { data: evRows } = await admin
          .from('organizer_events')
          .select('id, venue_name, address, city, organizer_email, venue_map_url');
        for (const ev of evRows || []) {
          const fallbackOrgMap = ev.organizer_email
            ? orgMapByEmail.get(String(ev.organizer_email).toLowerCase())
            : null;
          eventMapById.set(
            ev.id,
            ev.venue_map_url || fallbackOrgMap || buildGoogleMapsUrl(ev.venue_name, ev.address, ev.city)
          );
        }
      } catch {
        // fallback
      }
    }
    for (const ev of inMemoryOrganizerEvents) {
      if (!eventMapById.has(ev.id)) {
        const fallbackOrgMap = ev.organizer_email
          ? orgMapByEmail.get(ev.organizer_email.toLowerCase())
          : null;
        eventMapById.set(
          ev.id,
          ev.venue_map_url || fallbackOrgMap || buildGoogleMapsUrl(ev.venue_name, ev.address, ev.city)
        );
      }
    }

    return passes.map((p) => {
      const reg = regByEmail.get(p.vendor_email.toLowerCase());
      const orgMap = p.organizer_email
        ? orgMapByEmail.get(p.organizer_email.toLowerCase())
        : null;
      return {
        ...p,
        venue_map_url:
          p.venue_map_url ||
          eventMapById.get(p.event_id) ||
          orgMap ||
          buildGoogleMapsUrl(p.venue_name, '', p.city),
        vendor_kyc_status: reg?.verification_status || 'not_submitted',
        vendor_shop_location: reg ? `${reg.shop_location}, ${reg.city}` : null,
        vendor_category: reg?.business_category || null,
        vendor_products: (reg?.products || []).map((prod) => ({
          name: prod.name,
          category: prod.category,
          image_url: prod.image_url,
        })),
      };
    });
  },

  async getVendorPasses(vendorEmail?: string | null): Promise<StallPassRecord[]> {
    const all = await this.getAllPasses();
    if (!vendorEmail) return all;
    const normalized = vendorEmail.trim().toLowerCase();
    return all.filter((p) => p.vendor_email.toLowerCase() === normalized);
  },

  async getOrganizerPasses(organizerEmail?: string | null): Promise<StallPassRecord[]> {
    const all = await this.getAllPasses();
    const orgFiltered = organizerEmail
      ? (() => {
          const normalized = organizerEmail.trim().toLowerCase();
          return all.filter((p) => p.organizer_email?.toLowerCase() === normalized);
        })()
      : all;

    // Organizers see ONLY Admin-connected / issued passes and ONLY Vendor Name, Stall, and Product details
    return orgFiltered
      .filter((p) => p.application_status === 'approved' && p.pass_status === 'issued')
      .map((p) => ({
        ...p,
        vendor_email: '',
        vendor_phone: null,
        vendor_shop_location: null,
        vendor_kyc_status: undefined,
      }));
  },

  async adminConnectApplicationToEvent(input: {
    passId: string;
    eventId?: string;
    stallTypeId?: string;
    stallNumber?: string;
    adminEmail: string;
  }): Promise<StallPassRecord> {
    const now = new Date().toISOString();
    const all = await this.getAllPasses();
    const target = all.find((p) => p.id === input.passId);
    if (!target) throw new Error('APPLICATION_NOT_FOUND');

    const targetEventId = input.eventId || target.event_id;
    const orgEvents = await this.getAllOrganizerEvents();
    const targetEvent = orgEvents.find((e) => e.id === targetEventId) || (await this.getEventById(targetEventId));
    if (!targetEvent) throw new Error('EVENT_NOT_FOUND');

    const orgEv = targetEvent as Partial<OrganizerEventRecord>;
    const totalStalls = orgEv.total_stalls || 20;
    const bookedForEvent = all
      .filter((p) => p.event_id === targetEventId && p.pass_status === 'issued' && p.id !== target.id)
      .reduce((sum, p) => sum + p.quantity, 0);

    if (totalStalls - bookedForEvent < target.quantity) {
      throw new Error(`No stall availability left on ${targetEvent.title} (${totalStalls - bookedForEvent} remaining).`);
    }

    const stalls = await this.getStallTypesForEvent(targetEventId);
    const chosenStall =
      (input.stallTypeId ? stalls.find((s) => s.id === input.stallTypeId) : null) ||
      stalls.find((s) => s.id === target.stall_type_id) ||
      stalls[0];

    const issuedCount = all.filter(
      (p) => p.event_id === targetEventId && p.pass_status === 'issued'
    ).length;
    const assignedStall =
      input.stallNumber?.trim() ||
      target.stall_number ||
      `ST-${String(issuedCount + 1).padStart(2, '0')}`;
    const resolvedMapUrl =
      orgEv.venue_map_url ||
      buildGoogleMapsUrl(targetEvent.venue_name, targetEvent.address, targetEvent.city);

    const updatePayload = {
      event_id: targetEvent.id,
      event_title: targetEvent.title,
      venue_name: targetEvent.venue_name,
      city: targetEvent.city,
      starts_at: targetEvent.starts_at,
      organizer_email: orgEv.organizer_email || target.organizer_email || null,
      stall_type_id: chosenStall?.id || target.stall_type_id,
      stall_type_name: chosenStall?.name || target.stall_type_name,
      amount_paise: chosenStall ? chosenStall.price_paise * target.quantity : target.amount_paise,
      stall_number: assignedStall,
      application_status: 'approved' as const,
      pass_status: 'issued' as const,
      issued_by: input.adminEmail,
      issued_at: now,
      updated_at: now,
    };

    if (isSupabaseServiceConfigured()) {
      try {
        const admin = createAdminSupabaseClient();
        let { data, error } = await admin
          .from('stall_passes')
          .update({ ...updatePayload, venue_map_url: resolvedMapUrl })
          .eq('id', input.passId)
          .select('*')
          .single();
        if (error) {
          const retry = await admin
            .from('stall_passes')
            .update(updatePayload)
            .eq('id', input.passId)
            .select('*')
            .single();
          data = retry.data;
          error = retry.error;
        }
        if (!error && data) {
          return { ...(data as StallPassRecord), venue_map_url: data.venue_map_url || resolvedMapUrl };
        }
      } catch {
        // fallback
      }
    }

    const idx = inMemoryStallPasses.findIndex((p) => p.id === input.passId);
    if (idx === -1) throw new Error('APPLICATION_NOT_FOUND');
    inMemoryStallPasses[idx] = {
      ...inMemoryStallPasses[idx],
      ...updatePayload,
      venue_map_url: resolvedMapUrl,
    };
    return inMemoryStallPasses[idx];
  },

  async decideStallPass(input: {
    passId: string;
    decision: 'approved' | 'rejected';
    actorEmail: string;
    stallNumber?: string;
  }): Promise<StallPassRecord> {
    const now = new Date().toISOString();
    const all = await this.getAllPasses();
    const target = all.find((p) => p.id === input.passId);
    if (!target) throw new Error('PASS_NOT_FOUND');

    const issuedCount = all.filter(
      (p) => p.event_id === target.event_id && p.pass_status === 'issued'
    ).length;
    const assignedStall =
      input.decision === 'approved'
        ? input.stallNumber?.trim() || `ST-${String(issuedCount + 1).padStart(2, '0')}`
        : null;

    if (isSupabaseServiceConfigured()) {
      try {
        const admin = createAdminSupabaseClient();
        const { data, error } = await admin
          .from('stall_passes')
          .update({
            application_status: input.decision,
            pass_status: input.decision === 'approved' ? 'issued' : 'revoked',
            stall_number: assignedStall,
            issued_by: input.actorEmail,
            issued_at: input.decision === 'approved' ? now : null,
            updated_at: now,
          })
          .eq('id', input.passId)
          .select('*')
          .single();
        if (!error && data) return data as StallPassRecord;
      } catch {
        // fallback
      }
    }

    const idx = inMemoryStallPasses.findIndex((p) => p.id === input.passId);
    if (idx === -1) throw new Error('PASS_NOT_FOUND');
    inMemoryStallPasses[idx] = {
      ...inMemoryStallPasses[idx],
      application_status: input.decision,
      pass_status: input.decision === 'approved' ? 'issued' : 'revoked',
      stall_number: assignedStall,
      issued_by: input.actorEmail,
      issued_at: input.decision === 'approved' ? now : null,
      updated_at: now,
    };
    return inMemoryStallPasses[idx];
  },

  async issueDirectVendorPass(input: {
    event_id: string;
    vendor_email: string;
    vendor_name: string;
    vendor_phone?: string | null;
    business_name: string;
    stall_type_name?: string;
    stall_number?: string;
    quantity?: number;
    amount_paise?: number;
    issued_by: string;
  }): Promise<StallPassRecord> {
    const now = new Date().toISOString();
    const orgEvents = await this.getAllOrganizerEvents();
    const event =
      orgEvents.find((e) => e.id === input.event_id) ||
      (await this.getEventById(input.event_id));
    if (!event) throw new Error('EVENT_NOT_FOUND');

    const stalls = await this.getStallTypesForEvent(input.event_id);
    const defaultStall = stalls[0];
    const all = await this.getAllPasses();
    const issuedForEvent = all.filter(
      (p) => p.event_id === event.id && p.pass_status === 'issued'
    );
    const bookedQty = issuedForEvent.reduce((sum, p) => sum + p.quantity, 0);
    const qty = Math.max(1, input.quantity || 1);
    const orgEv = event as Partial<OrganizerEventRecord>;
    const totalStalls = orgEv.total_stalls || 20;

    if (totalStalls - bookedQty < qty) {
      throw new Error(`Only ${Math.max(0, totalStalls - bookedQty)} stall(s) remaining on ${event.title}.`);
    }

    const passCode = `EU-${Math.random().toString(36).slice(2, 8).toUpperCase()}`;
    const stallNum = input.stall_number?.trim() || `ST-${String(issuedForEvent.length + 1).padStart(2, '0')}`;
    const resolvedMapUrl =
      orgEv.venue_map_url ||
      buildGoogleMapsUrl(event.venue_name, event.address, event.city);

    if (isSupabaseServiceConfigured()) {
      try {
        const admin = createAdminSupabaseClient();
        const baseInsert = {
          pass_code: passCode,
          event_id: event.id,
          event_title: event.title,
          venue_name: event.venue_name,
          city: event.city,
          starts_at: event.starts_at,
          organizer_email: orgEv.organizer_email || null,
          vendor_email: input.vendor_email.trim().toLowerCase(),
          vendor_name: input.vendor_name.trim(),
          vendor_phone: input.vendor_phone || null,
          business_name: input.business_name.trim(),
          stall_type_id: defaultStall?.id || null,
          stall_type_name: input.stall_type_name?.trim() || defaultStall?.name || 'Standard Stall',
          stall_number: stallNum,
          quantity: qty,
          amount_paise: input.amount_paise ?? defaultStall?.price_paise ?? 0,
          message: 'Connected by Event.updates Admin',
          application_status: 'approved',
          pass_status: 'issued',
          issued_by: input.issued_by,
          issued_at: now,
          created_at: now,
          updated_at: now,
        };
        let { data, error } = await admin
          .from('stall_passes')
          .insert({ ...baseInsert, venue_map_url: resolvedMapUrl })
          .select('*')
          .single();
        if (error) {
          const retry = await admin
            .from('stall_passes')
            .insert(baseInsert)
            .select('*')
            .single();
          data = retry.data;
          error = retry.error;
        }
        if (!error && data) {
          return { ...(data as StallPassRecord), venue_map_url: data.venue_map_url || resolvedMapUrl };
        }
      } catch {
        // fallback
      }
    }

    const record: StallPassRecord = {
      id: crypto.randomUUID(),
      pass_code: passCode,
      event_id: event.id,
      event_title: event.title,
      venue_name: event.venue_name,
      city: event.city,
      venue_map_url: resolvedMapUrl,
      starts_at: event.starts_at,
      organizer_email: orgEv.organizer_email || null,
      vendor_email: input.vendor_email.trim().toLowerCase(),
      vendor_name: input.vendor_name.trim(),
      vendor_phone: input.vendor_phone || null,
      business_name: input.business_name.trim(),
      stall_type_id: defaultStall?.id || null,
      stall_type_name: input.stall_type_name?.trim() || defaultStall?.name || 'Standard Stall',
      stall_number: stallNum,
      quantity: qty,
      amount_paise: input.amount_paise ?? defaultStall?.price_paise ?? 0,
      message: 'Connected by Event.updates Admin',
      application_status: 'approved',
      pass_status: 'issued',
      issued_by: input.issued_by,
      issued_at: now,
      created_at: now,
      updated_at: now,
    };
    inMemoryStallPasses.unshift(record);
    return record;
  },

  async updateAdminPass(
    passId: string,
    input: {
      event_id?: string;
      vendor_name?: string;
      vendor_email?: string;
      vendor_phone?: string | null;
      business_name?: string;
      stall_type_name?: string;
      stall_number?: string | null;
      quantity?: number;
      amount_paise?: number;
      venue_map_url?: string | null;
      message?: string | null;
      pass_status?: 'pending_approval' | 'issued' | 'revoked';
    }
  ): Promise<StallPassRecord> {
    const now = new Date().toISOString();
    const all = await this.getAllPasses();
    const current = all.find((p) => p.id === passId);
    if (!current) throw new Error('PASS_NOT_FOUND');

    let eventUpdate: Partial<StallPassRecord> = {};
    if (input.event_id && input.event_id !== current.event_id) {
      const orgEvents = await this.getAllOrganizerEvents();
      const targetEvent =
        orgEvents.find((e) => e.id === input.event_id) ||
        (await this.getEventById(input.event_id));
      if (!targetEvent) throw new Error('EVENT_NOT_FOUND');
      const orgEv = targetEvent as Partial<OrganizerEventRecord>;
      eventUpdate = {
        event_id: targetEvent.id,
        event_title: targetEvent.title,
        venue_name: targetEvent.venue_name,
        city: targetEvent.city,
        starts_at: targetEvent.starts_at,
        organizer_email: orgEv.organizer_email || current.organizer_email || null,
        venue_map_url:
          input.venue_map_url?.trim() ||
          orgEv.venue_map_url ||
          buildGoogleMapsUrl(targetEvent.venue_name, targetEvent.address, targetEvent.city),
      };
    }

    const nextPassStatus = input.pass_status || current.pass_status;
    const nextAppStatus: 'pending' | 'approved' | 'rejected' =
      nextPassStatus === 'issued'
        ? 'approved'
        : nextPassStatus === 'revoked'
        ? 'rejected'
        : 'pending';

    const basePayload = {
      ...eventUpdate,
      ...(input.vendor_name !== undefined ? { vendor_name: input.vendor_name.trim() } : {}),
      ...(input.vendor_email !== undefined
        ? { vendor_email: input.vendor_email.trim().toLowerCase() }
        : {}),
      ...(input.vendor_phone !== undefined
        ? { vendor_phone: input.vendor_phone?.trim() || null }
        : {}),
      ...(input.business_name !== undefined ? { business_name: input.business_name.trim() } : {}),
      ...(input.stall_type_name !== undefined
        ? { stall_type_name: input.stall_type_name.trim() }
        : {}),
      ...(input.stall_number !== undefined
        ? { stall_number: input.stall_number?.trim() || null }
        : {}),
      ...(input.quantity !== undefined ? { quantity: Math.max(1, Number(input.quantity)) } : {}),
      ...(input.amount_paise !== undefined
        ? { amount_paise: Math.max(0, Math.round(Number(input.amount_paise))) }
        : {}),
      ...(input.message !== undefined ? { message: input.message?.trim() || null } : {}),
      pass_status: nextPassStatus,
      application_status: nextAppStatus,
      updated_at: now,
    };

    const resolvedMap =
      input.venue_map_url !== undefined
        ? input.venue_map_url?.trim() || null
        : eventUpdate.venue_map_url ?? current.venue_map_url ?? null;

    if (isSupabaseServiceConfigured()) {
      try {
        const admin = createAdminSupabaseClient();
        let { data, error } = await admin
          .from('stall_passes')
          .update({
            ...basePayload,
            ...(resolvedMap !== undefined ? { venue_map_url: resolvedMap } : {}),
          })
          .eq('id', passId)
          .select('*')
          .single();

        if (error) {
          const retry = await admin
            .from('stall_passes')
            .update(basePayload)
            .eq('id', passId)
            .select('*')
            .single();
          data = retry.data;
          error = retry.error;
        }

        if (!error && data) {
          return {
            ...(data as StallPassRecord),
            venue_map_url: data.venue_map_url || resolvedMap,
          };
        }
      } catch {
        // fallback
      }
    }

    const idx = inMemoryStallPasses.findIndex((p) => p.id === passId);
    if (idx === -1) throw new Error('PASS_NOT_FOUND');
    inMemoryStallPasses[idx] = {
      ...inMemoryStallPasses[idx],
      ...basePayload,
      venue_map_url: resolvedMap,
    };
    return inMemoryStallPasses[idx];
  },
};
