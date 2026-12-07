-- 005_vendor_login_accounts.sql
-- Event.updates: Passwordless Vendor Login Accounts (Name + Mobile Number or Email)

CREATE TABLE IF NOT EXISTS public.vendor_accounts (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    vendor_name TEXT NOT NULL,
    email TEXT UNIQUE,
    contact_phone TEXT UNIQUE,
    last_login_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now()),
    created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now()),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now()),
    CONSTRAINT vendor_account_contact_check CHECK (
        email IS NOT NULL OR contact_phone IS NOT NULL
    )
);

CREATE INDEX IF NOT EXISTS idx_vendor_accounts_email ON public.vendor_accounts(email);
CREATE INDEX IF NOT EXISTS idx_vendor_accounts_phone ON public.vendor_accounts(contact_phone);

ALTER TABLE public.vendor_accounts ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admin can view vendor accounts"
    ON public.vendor_accounts FOR SELECT
    TO authenticated
    USING (public.is_admin());

-- Allow vendor_registrations to match by phone when vendor signs in via mobile only
ALTER TABLE public.vendor_registrations
    ALTER COLUMN email DROP NOT NULL;

