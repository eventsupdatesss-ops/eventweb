-- 004_vendor_onboarding_and_products.sql
-- Event.updates: Vendor Onboarding (KYC, Aadhaar, Shop Location) & Product Catalog

-- 1. Extend vendor_profiles with optional KYC & location columns
ALTER TABLE public.vendor_profiles
    ADD COLUMN IF NOT EXISTS owner_name TEXT,
    ADD COLUMN IF NOT EXISTS email TEXT,
    ADD COLUMN IF NOT EXISTS shop_location TEXT,
    ADD COLUMN IF NOT EXISTS city TEXT,
    ADD COLUMN IF NOT EXISTS state TEXT,
    ADD COLUMN IF NOT EXISTS pincode TEXT,
    ADD COLUMN IF NOT EXISTS aadhar_number TEXT,
    ADD COLUMN IF NOT EXISTS aadhar_card_url TEXT,
    ADD COLUMN IF NOT EXISTS onboarding_status TEXT NOT NULL DEFAULT 'pending_verification'
        CHECK (onboarding_status IN ('draft', 'pending_verification', 'verified', 'rejected'));

-- 2. Dedicated Vendor Registrations table (works with or without Supabase auth.users FK)
CREATE TABLE IF NOT EXISTS public.vendor_registrations (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
    vendor_name TEXT NOT NULL,
    email TEXT NOT NULL UNIQUE,
    business_name TEXT NOT NULL,
    business_category TEXT NOT NULL,
    contact_phone TEXT NOT NULL,
    shop_location TEXT NOT NULL,
    city TEXT NOT NULL DEFAULT '',
    state TEXT NOT NULL DEFAULT '',
    pincode TEXT NOT NULL DEFAULT '',
    gst_or_fssai TEXT,
    business_description TEXT,
    aadhar_number TEXT NOT NULL,
    aadhar_card_path TEXT,
    aadhar_card_url TEXT,
    verification_status TEXT NOT NULL DEFAULT 'pending_review'
        CHECK (verification_status IN ('pending_review', 'verified', 'rejected')),
    rejection_reason TEXT,
    reviewed_by TEXT,
    reviewed_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now()),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now())
);

CREATE INDEX IF NOT EXISTS idx_vendor_registrations_email ON public.vendor_registrations(email);
CREATE INDEX IF NOT EXISTS idx_vendor_registrations_status ON public.vendor_registrations(verification_status);

-- 3. Vendor Products table (each vendor submits product list + product images)
CREATE TABLE IF NOT EXISTS public.vendor_products (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    vendor_registration_id UUID NOT NULL REFERENCES public.vendor_registrations(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    category TEXT NOT NULL,
    price_paise BIGINT NOT NULL DEFAULT 0 CHECK (price_paise >= 0),
    description TEXT,
    image_path TEXT,
    image_url TEXT,
    display_order INTEGER NOT NULL DEFAULT 0,
    created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now()),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now())
);

CREATE INDEX IF NOT EXISTS idx_vendor_products_registration ON public.vendor_products(vendor_registration_id);

-- 4. Row Level Security Policies
ALTER TABLE public.vendor_registrations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.vendor_products ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Vendors can view and update their own registration"
    ON public.vendor_registrations FOR ALL
    TO authenticated
    USING (user_id = auth.uid() OR public.is_admin());

CREATE POLICY "Vendors can manage their own products"
    ON public.vendor_products FOR ALL
    TO authenticated
    USING (
        EXISTS (
            SELECT 1 FROM public.vendor_registrations vr
            WHERE vr.id = vendor_products.vendor_registration_id
              AND (vr.user_id = auth.uid() OR public.is_admin())
        )
    );

-- 5. Supabase Storage Bucket for Aadhaar Cards & Product Images
INSERT INTO storage.buckets (id, name, public)
VALUES ('vendor-assets', 'vendor-assets', true)
ON CONFLICT (id) DO NOTHING;

CREATE POLICY "Public read access for vendor assets"
    ON storage.objects FOR SELECT
    TO public
    USING (bucket_id = 'vendor-assets');

CREATE POLICY "Authenticated upload for vendor assets"
    ON storage.objects FOR INSERT
    TO authenticated
    WITH CHECK (bucket_id = 'vendor-assets');

