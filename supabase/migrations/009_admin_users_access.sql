-- 009_admin_users_access.sql
-- Grants Admin access to authorized Google / Supabase accounts

-- 1. Dedicated Admin Allowlist Table
CREATE TABLE IF NOT EXISTS public.admin_users (
    email TEXT PRIMARY KEY,
    role TEXT NOT NULL DEFAULT 'admin' CHECK (role IN ('admin')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now())
);

-- 2. Seed authorized admin emails
INSERT INTO public.admin_users (email, role)
VALUES
    ('events.updatesss@gmail.com', 'admin'),
    ('sasvanthu.g.2006@gmail.com', 'admin'),
    ('monigavs07@gmail.com', 'admin')
ON CONFLICT (email) DO UPDATE SET role = 'admin';

-- 3. Promote existing matching auth.users rows into public.profiles as admin
INSERT INTO public.profiles (id, full_name, role)
SELECT
    u.id,
    COALESCE(u.raw_user_meta_data->>'full_name', u.raw_user_meta_data->>'name', split_part(u.email, '@', 1)),
    'admin'
FROM auth.users u
WHERE lower(u.email) IN (
    'events.updatesss@gmail.com',
    'sasvanthu.g.2006@gmail.com',
    'monigavs07@gmail.com'
)
ON CONFLICT (id) DO UPDATE
SET role = 'admin', updated_at = timezone('utc', now());

-- 4. Trigger to auto-assign admin role in public.profiles when these emails sign up via Google OAuth
CREATE OR REPLACE FUNCTION public.sync_admin_profile_role()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
    IF EXISTS (
        SELECT 1 FROM public.admin_users a
        WHERE lower(a.email) = lower(NEW.email)
    ) THEN
        INSERT INTO public.profiles (id, full_name, role)
        VALUES (
            NEW.id,
            COALESCE(NEW.raw_user_meta_data->>'full_name', NEW.raw_user_meta_data->>'name', split_part(NEW.email, '@', 1)),
            'admin'
        )
        ON CONFLICT (id) DO UPDATE
        SET role = 'admin', updated_at = timezone('utc', now());
    END IF;
    RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_sync_admin_profile_role ON auth.users;
CREATE TRIGGER trg_sync_admin_profile_role
AFTER INSERT OR UPDATE OF email ON auth.users
FOR EACH ROW
EXECUTE FUNCTION public.sync_admin_profile_role();

GRANT SELECT ON public.admin_users TO service_role;

