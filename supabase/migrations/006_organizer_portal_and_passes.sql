-- 006_organizer_portal_and_passes.sql
-- Event.updates: Organizer Accounts, Organizer Events (Location & Stall Counts), and Interconnected Vendor Stall Passes

-- 1. Organizer Accounts & Profile Locations
CREATE TABLE IF NOT EXISTS public.organizer_accounts (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    organization_name TEXT NOT NULL,
    contact_person TEXT NOT NULL,
    email TEXT UNIQUE,
    contact_phone TEXT,
    primary_location TEXT NOT NULL DEFAULT '',
    address TEXT NOT NULL DEFAULT '',
    city TEXT NOT NULL DEFAULT 'Chennai',
    state TEXT NOT NULL DEFAULT 'Tamil Nadu',
    pincode TEXT NOT NULL DEFAULT '',
    bio TEXT,
    verification_status TEXT NOT NULL DEFAULT 'verified'
        CHECK (verification_status IN ('pending_review', 'verified', 'rejected')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now()),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now())
);

CREATE INDEX IF NOT EXISTS idx_organizer_accounts_email ON public.organizer_accounts(email);

-- 2. Organizer Events (with Venue Location & Total Stall Count)
CREATE TABLE IF NOT EXISTS public.organizer_events (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    organizer_account_id UUID REFERENCES public.organizer_accounts(id) ON DELETE SET NULL,
    organizer_name TEXT NOT NULL,
    organizer_email TEXT,
    title TEXT NOT NULL,
    description TEXT NOT NULL,
    event_category TEXT NOT NULL,
    venue_name TEXT NOT NULL,
    address TEXT NOT NULL,
    city TEXT NOT NULL DEFAULT 'Chennai',
    state TEXT NOT NULL DEFAULT 'Tamil Nadu',
    pincode TEXT NOT NULL DEFAULT '',
    starts_at TIMESTAMPTZ NOT NULL,
    ends_at TIMESTAMPTZ NOT NULL,
    expected_footfall INTEGER DEFAULT 2000,
    total_stalls INTEGER NOT NULL DEFAULT 20 CHECK (total_stalls > 0),
    review_status TEXT NOT NULL DEFAULT 'pending_review'
        CHECK (review_status IN ('pending_review', 'approved', 'rejected')),
    publication_status TEXT NOT NULL DEFAULT 'unpublished'
        CHECK (publication_status IN ('unpublished', 'published', 'closed')),
    rejection_reason TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now()),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now())
);

CREATE INDEX IF NOT EXISTS idx_organizer_events_status ON public.organizer_events(review_status, publication_status);

-- 3. Organizer Event Stall Types
CREATE TABLE IF NOT EXISTS public.organizer_stall_types (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    event_id UUID NOT NULL REFERENCES public.organizer_events(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    description TEXT,
    vendor_category TEXT NOT NULL DEFAULT 'All Categories',
    price_paise BIGINT NOT NULL DEFAULT 0 CHECK (price_paise >= 0),
    currency TEXT NOT NULL DEFAULT 'INR',
    total_capacity INTEGER NOT NULL DEFAULT 10 CHECK (total_capacity > 0),
    created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now()),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now())
);

CREATE INDEX IF NOT EXISTS idx_organizer_stall_types_event ON public.organizer_stall_types(event_id);

-- 4. Interconnected Vendor Stall Passes & Applications
CREATE TABLE IF NOT EXISTS public.stall_passes (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    pass_code TEXT NOT NULL UNIQUE,
    event_id TEXT NOT NULL,
    event_title TEXT NOT NULL,
    venue_name TEXT NOT NULL,
    city TEXT NOT NULL DEFAULT 'Chennai',
    starts_at TIMESTAMPTZ NOT NULL,
    organizer_email TEXT,
    vendor_email TEXT NOT NULL,
    vendor_name TEXT NOT NULL,
    vendor_phone TEXT,
    business_name TEXT NOT NULL,
    stall_type_id TEXT,
    stall_type_name TEXT NOT NULL,
    stall_number TEXT,
    quantity INTEGER NOT NULL DEFAULT 1 CHECK (quantity > 0),
    amount_paise BIGINT NOT NULL DEFAULT 0,
    message TEXT,
    application_status TEXT NOT NULL DEFAULT 'pending'
        CHECK (application_status IN ('pending', 'approved', 'rejected')),
    pass_status TEXT NOT NULL DEFAULT 'pending_approval'
        CHECK (pass_status IN ('pending_approval', 'issued', 'revoked')),
    issued_by TEXT,
    issued_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now()),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now())
);

CREATE INDEX IF NOT EXISTS idx_stall_passes_vendor ON public.stall_passes(vendor_email);
CREATE INDEX IF NOT EXISTS idx_stall_passes_event ON public.stall_passes(event_id);

-- Grants for Supabase service_role, anon, and authenticated
GRANT USAGE ON SCHEMA public TO anon, authenticated, service_role;
GRANT ALL ON ALL TABLES IN SCHEMA public TO service_role;
GRANT ALL ON ALL SEQUENCES IN SCHEMA public TO service_role;
GRANT SELECT ON public.organizer_accounts, public.organizer_events, public.organizer_stall_types, public.stall_passes TO anon, authenticated;

